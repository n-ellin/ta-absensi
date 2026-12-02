// ============================================================================
// API client E-Absensi
// Semua pemanggilan backend terpusat di sini: auth, refresh token, dan CRUD user.
// ============================================================================
(function (global) {
  'use strict';

  const CONFIG = global.EABSENSI_CONFIG || {};
  const API_BASE_URL = String(CONFIG.API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');
  const KEYS = {
    access: 'eabsensi.access_token',
    refresh: 'eabsensi.refresh_token',
    user: 'eabsensi.user'
  };

  const ROLE_LABEL_BY_NAME = {
    admin: 'Admin / Staf Kurikulum',
    waka_kurikulum: 'Waka Kurikulum',
    waka_kesiswaan: 'Waka Kesiswaan',
    guru_mapel: 'Guru Mata Pelajaran',
    wali_kelas: 'Wali Kelas',
    siswa_inti: 'Siswa Inti',
    siswa: 'Siswa'
  };
  const ROLE_NAME_BY_LABEL = Object.keys(ROLE_LABEL_BY_NAME).reduce((acc, name) => {
    acc[ROLE_LABEL_BY_NAME[name]] = name;
    return acc;
  }, {});
  const STUDENT_ROLES = ['siswa', 'siswa_inti'];
  const ASSIGNABLE_ROLES = ['admin', 'waka_kurikulum', 'waka_kesiswaan', 'guru_mapel'];
  const INACTIVE_REASON_LABEL = {
    graduated: 'Lulus',
    transferred: 'Keluar / Mutasi',
    other: 'Lainnya'
  };

  class ApiError extends Error {
    constructor(message, extra) {
      super(message);
      this.name = 'ApiError';
      extra = extra || {};
      this.status = extra.status || 0;
      this.code = extra.code || 'HTTP_ERROR';
      this.errors = extra.errors || [];
      this.data = extra.data || null;
    }

    fieldError(field) {
      const found = this.errors.find(item => item && item.field === field);
      return found ? found.message : '';
    }
  }

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      if (value === null || value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (err) { /* storage bisa diblokir browser */ }
  }

  function getAccessToken() { return readStorage(KEYS.access, ''); }
  function getRefreshToken() { return readStorage(KEYS.refresh, ''); }

  function getStoredUser() {
    const raw = readStorage(KEYS.user, '');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (err) { return null; }
  }

  function setSession(data) {
    if (!data || !data.access_token) throw new ApiError('Respons login tidak memuat access token.');
    writeStorage(KEYS.access, data.access_token);
    if (data.refresh_token) writeStorage(KEYS.refresh, data.refresh_token);
    if (data.user) writeStorage(KEYS.user, JSON.stringify(data.user));
  }

  function clearSession() {
    writeStorage(KEYS.access, null);
    writeStorage(KEYS.refresh, null);
    writeStorage(KEYS.user, null);
  }

  function roleName(role) {
    if (!role) return '';
    return typeof role === 'string' ? role : (role.name || '');
  }

  function roleLabel(role) {
    if (!role) return '';
    if (typeof role === 'string') return ROLE_LABEL_BY_NAME[role] || role;
    return role.label || ROLE_LABEL_BY_NAME[role.name] || role.name;
  }

  function roleNamesOf(user) {
    return ((user && user.roles) || []).map(roleName).filter(Boolean);
  }

  function isAdmin(user) {
    return roleNamesOf(user).includes('admin');
  }

  function isStudent(user) {
    return roleNamesOf(user).some(name => STUDENT_ROLES.includes(name));
  }

  function normalizeUser(user) {
    const roles = ((user && user.roles) || []).map(role => {
      if (typeof role === 'string') {
        return { name: role, label: ROLE_LABEL_BY_NAME[role] || role };
      }
      return {
        name: role.name,
        label: role.label || ROLE_LABEL_BY_NAME[role.name] || role.name,
        assignable: role.assignable,
        category: role.category
      };
    });
    return {
      id: user.id,
      nama: user.name || '',
      surel: user.email || '',
      nisn: user.nisn || null,
      avatar: user.avatar_url || null,
      peran: roles.map(role => role.label),
      roleNames: roles.map(role => role.name),
      roles: roles,
      aktif: !!user.is_active,
      arsip: !!user.archived_at,
      alasan: user.inactive_reason || null,
      sejak: user.deactivated_at || null,
      dibuat: user.created_at || null,
      diubah: user.updated_at || null,
      updated_at: user.updated_at || null,
      mentah: user
    };
  }

  function currentRelativeUrl() {
    const file = location.pathname.split('/').pop() || 'beranda.html';
    return file + location.search + location.hash;
  }

  function loginUrl(error, next) {
    const params = new URLSearchParams();
    if (error) params.set('error', error);
    if (next && next !== 'login.html') params.set('next', next);
    const query = params.toString();
    return 'login.html' + (query ? '?' + query : '');
  }

  function requireAdmin() {
    const user = getStoredUser();
    if (!getAccessToken() || !user) {
      location.replace(loginUrl('', currentRelativeUrl()));
      return null;
    }
    if (!isAdmin(user)) {
      clearSession();
      location.replace(loginUrl('forbidden'));
      return null;
    }
    return user;
  }

  function formatDate(value, options) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('id-ID', options || { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function buildQuery(params) {
    const search = new URLSearchParams();
    Object.keys(params || {}).forEach(key => {
      const value = params[key];
      if (value === undefined || value === null || value === '') return;
      if (Array.isArray(value)) {
        value.forEach(item => {
          if (item !== undefined && item !== null && item !== '') search.append(key + '[]', item);
        });
      } else {
        search.append(key, value);
      }
    });
    const query = search.toString();
    return query ? '?' + query : '';
  }

  async function refreshSession() {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;
    try {
      const response = await fetch(API_BASE_URL + '/api/v1/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
        mode: 'cors'
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload || !payload.success || !payload.data || !payload.data.access_token) {
        clearSession();
        return false;
      }
      setSession(payload.data);
      return true;
    } catch (err) {
      clearSession();
      return false;
    }
  }

  async function doRequest(path, options) {
    options = options || {};
    const method = options.method || 'GET';
    const auth = options.auth !== false;
    const retry = options.retry !== false;
    const headers = { Accept: 'application/json' };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth && getAccessToken()) headers.Authorization = 'Bearer ' + getAccessToken();

    let response;
    try {
      response = await fetch(API_BASE_URL + path, {
        method: method,
        headers: headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        mode: 'cors'
      });
    } catch (err) {
      throw new ApiError('Tidak dapat terhubung ke server. Pastikan backend berjalan di ' + API_BASE_URL + '.');
    }

    const text = await response.text();
    let payload = null;
    if (text) {
      try { payload = JSON.parse(text); } catch (err) { payload = null; }
    }

    if (!response.ok) {
      const error = new ApiError(
        (payload && payload.message) || ('Permintaan gagal (HTTP ' + response.status + ')'),
        {
          status: response.status,
          code: (payload && payload.code) || 'HTTP_ERROR',
          errors: (payload && payload.errors) || [],
          data: (payload && payload.data) || null
        }
      );

      if (auth && response.status === 401) {
        if (retry && error.code === 'AUTH_TOKEN_EXPIRED' && getRefreshToken()) {
          const refreshed = await refreshSession();
          if (refreshed) {
            return doRequest(path, Object.assign({}, options, { retry: false }));
          }
        }
        clearSession();
        location.replace(loginUrl('expired', currentRelativeUrl()));
      }
      throw error;
    }

    if (payload && payload.success === false) {
      throw new ApiError(payload.message || 'Permintaan gagal.', {
        status: response.status,
        code: payload.code || 'ERROR',
        errors: payload.errors || [],
        data: payload.data || null
      });
    }

    return payload ? payload.data : null;
  }

  async function login(identifier, password) {
    const data = await doRequest('/api/v1/auth/login', {
      method: 'POST',
      auth: false,
      body: {
        identifier: identifier,
        password: password,
        device_info: (navigator.userAgent || 'Web').slice(0, 255)
      }
    });
    setSession(data);
    return data.user;
  }

  async function logout() {
    const token = getAccessToken();
    const refreshToken = getRefreshToken();
    try {
      if (token) {
        await fetch(API_BASE_URL + '/api/v1/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: 'Bearer ' + token
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
          mode: 'cors'
        });
      }
    } catch (err) { /* tetap hapus sesi lokal */ }
    clearSession();
    location.replace('login.html');
  }

  const users = {
    list(params) {
      return doRequest('/api/v1/users' + buildQuery(params || {}));
    },
    get(id) {
      return doRequest('/api/v1/users/' + encodeURIComponent(id));
    },
    create(payload) {
      return doRequest('/api/v1/users', { method: 'POST', body: payload });
    },
    update(id, payload) {
      return doRequest('/api/v1/users/' + encodeURIComponent(id), { method: 'PATCH', body: payload });
    },
    setStatus(id, payload) {
      return doRequest('/api/v1/users/' + encodeURIComponent(id) + '/status', { method: 'PATCH', body: payload });
    },
    replaceRoles(id, roles) {
      return doRequest('/api/v1/users/' + encodeURIComponent(id) + '/roles', {
        method: 'PUT',
        body: { roles: roles }
      });
    },
    remove(id) {
      return doRequest('/api/v1/users/' + encodeURIComponent(id), { method: 'DELETE' });
    },
    async findByEmail(email) {
      const data = await users.list({ q: email, limit: 100 });
      const target = String(email || '').toLowerCase();
      const found = ((data && data.items) || []).find(item => String(item.email || '').toLowerCase() === target);
      return found || null;
    }
  };

  const roles = {
    async list() {
      const data = await doRequest('/api/v1/roles');
      return (data && data.roles) || [];
    }
  };

  function ini(name) {
    return String(name || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase();
  }

  function initShell(user) {
    if (!user) return;
    const profile = document.querySelector('.profile');
    if (profile) {
      const avatar = profile.querySelector('.avatar');
      const name = profile.querySelector('.profile-text strong');
      const role = profile.querySelector('.profile-text small');
      if (avatar) avatar.textContent = ini(user.name);
      if (name) name.textContent = user.name || 'Admin';
      if (role) {
        const labels = roleNamesOf(user).map(name => ROLE_LABEL_BY_NAME[name] || name);
        role.textContent = labels.length ? labels.join(' · ') : 'Pengguna';
      }
    }
    const logoutLink = document.querySelector('.sidebar-bottom .menu-item');
    if (logoutLink) {
      logoutLink.href = '#';
      logoutLink.addEventListener('click', event => {
        event.preventDefault();
        logout();
      });
    }
  }

  global.EAbsensi = {
    API_BASE_URL: API_BASE_URL,
    ApiError: ApiError,
    KEYS: KEYS,
    ROLE_LABEL_BY_NAME: ROLE_LABEL_BY_NAME,
    ROLE_NAME_BY_LABEL: ROLE_NAME_BY_LABEL,
    STUDENT_ROLES: STUDENT_ROLES,
    ASSIGNABLE_ROLES: ASSIGNABLE_ROLES,
    INACTIVE_REASON_LABEL: INACTIVE_REASON_LABEL,
    request: doRequest,
    login: login,
    logout: logout,
    refreshSession: refreshSession,
    getAccessToken: getAccessToken,
    getRefreshToken: getRefreshToken,
    getUser: getStoredUser,
    clearSession: clearSession,
    requireAdmin: requireAdmin,
    initShell: initShell,
    normalizeUser: normalizeUser,
    roleName: roleName,
    roleLabel: roleLabel,
    roleNamesOf: roleNamesOf,
    isAdmin: isAdmin,
    isStudent: isStudent,
    formatDate: formatDate,
    buildQuery: buildQuery,
    loginUrl: loginUrl,
    users: users,
    roles: roles
  };
})(window);
