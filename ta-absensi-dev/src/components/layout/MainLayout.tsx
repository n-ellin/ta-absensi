import { Button } from "@/components/ui/Button";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  LockKeyhole,
  LogOut,
  Menu,
  PanelLeft,
  UserRound,
  X,
} from "lucide-react";
import eAbsensiLogo from "@/assets/e-absensi-logo.svg";
import {
  formatRoleLabel,
  ROLE_LABELS,
  type RoleCode,
  getBreadcrumbForPath,
  getNavigationForRoles,
  getUserInitials,
  type NavItem,
} from "@/core/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useProfileSync } from "@/features/auth/hooks/useProfileSync";
import { Modal } from "@/components/ui/Modal/Modal";
import { Toaster } from "@/components/ui/Toast";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePresence } from "@/hooks/usePresence";
import "./MainLayout.css";
import NotificationBell from "@/features/notifications/components/NotificationBell";
import { NotificationContext, useNotificationFeed } from "@/features/notifications/hooks/useNotifications";

export interface MainLayoutProps {
  children?: ReactNode;
  breadcrumb?: string[];
  pendingLeaveCount?: number;
  /** Di HP: panah kembali ke alamat ini menggantikan menu, lonceng, dan avatar. */
  mobileBack?: string;
}

const MainLayout = (props: MainLayoutProps) => {
  const { user, token } = useAuth();
  const scope = [user?.id, token?.startsWith("dummy-token-"), ...user?.roles ?? []].join(":");
  return <LayoutSession key={scope} {...props} />;
};

const LayoutSession = (props: MainLayoutProps) => {
  const notifications = useNotificationFeed();
  return (
    <NotificationContext.Provider value={notifications}>
      <LayoutContent {...props} />
    </NotificationContext.Provider>
  );
};

const LayoutContent = ({
  children,
  breadcrumb,
  pendingLeaveCount = 0,
  mobileBack,
}: MainLayoutProps) => {
  const { user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();
  useProfileSync();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  // Jendela laptop yang sempit: sidebar menciut supaya isi halaman tetap lega, sampai pengguna memilih sendiri.
  const narrowDesktop = useMediaQuery("(min-width: 840px) and (max-width: 991.98px)");
  const [collapsedChoice, setCollapsed] = useState<boolean | null>(null);
  const collapsed = collapsedChoice ?? narrowDesktop;
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );

  const profileRef = useRef<HTMLDivElement>(null);
  const backdropPresence = usePresence(mobileOpen);
  const dropdownPresence = usePresence(profileOpen);

  const navGroups = useMemo(
    () => getNavigationForRoles(user?.roles),
    [user?.roles],
  );

  const activeBreadcrumb = useMemo(
    () => breadcrumb ?? getBreadcrumbForPath(location.pathname),
    [breadcrumb, location.pathname],
  );

  const roleLabel = useMemo(
    () => formatRoleLabel(user?.roles),
    [user?.roles],
  );
  const initials = useMemo(() => getUserInitials(user?.name), [user?.name]);

  // Tutup dropdown profil saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!profileOpen && !mobileOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen, mobileOpen]);

  const isParentActive = (item: NavItem) =>
    Boolean(
      item.children?.some((sub) => location.pathname.startsWith(sub.path)),
    );

  // Tutup grup menu lain saat berpindah halaman; grup aktif tetap terbuka.
  useEffect(() => {
    setExpandedGroups({});
  }, [location.pathname]);

  const isGroupExpanded = (item: NavItem) =>
    expandedGroups[item.id] ?? isParentActive(item);

  const toggleGroup = (id: string) => {
    if (collapsed) {
      setCollapsed(false);
      setExpandedGroups((prev) => ({ ...prev, [id]: true }));
      return;
    }
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getBadgeCount = (item: NavItem) => {
    if (item.badgeKey === "pendingLeave") return pendingLeaveCount;
    return 0;
  };

  const pageTitle = activeBreadcrumb[activeBreadcrumb.length - 1] ?? "Beranda";

  return (
    <div className="app-shell">
      {/* Backdrop mobile drawer */}
      {backdropPresence.mounted && (
        <Button variant="custom"
          type="button"
          className={`app-sidebar__backdrop presence-backdrop ${
            backdropPresence.state === "entering" ? "is-entering" : "is-leaving"
          }`}
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar POV per Role */}
      <aside
        className={`app-sidebar${mobileOpen ? " is-open" : ""}${
          collapsed ? " is-collapsed" : ""
        }`}
        aria-label="Navigasi utama"
      >
        <div className="app-sidebar__brand">
          <Link
            to="/dashboard"
            className="app-sidebar__brand-link"
            onClick={() => setMobileOpen(false)}
          >
            <span className="app-sidebar__logo-box">
              <img src={eAbsensiLogo} alt="" />
            </span>
            <span className="app-sidebar__brand-text">E-Absensi SMK</span>
          </Link>

          {/* Tombol collapse di desktop */}
          <Button variant="custom"
            type="button"
            className="app-sidebar__toggle app-sidebar__toggle--collapse"
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft size={16} />
          </Button>

          {/* Tombol tutup di mobile */}
          <Button variant="custom"
            type="button"
            className="app-sidebar__toggle app-sidebar__toggle--close"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </Button>
        </div>

        <nav className="app-sidebar__nav">
          {navGroups.map((group, groupIdx) => (
            <div key={group.id} className="app-sidebar__group">
              {groupIdx > 0 && <div className="app-sidebar__divider" />}

              {group.items.map((item) => {
                const Icon = item.icon;
                const badgeCount = getBadgeCount(item);

                if (item.children?.length) {
                  const expanded = isGroupExpanded(item);
                  const activeParent = isParentActive(item);

                  return (
                    <div key={item.id}>
                      <Button variant="custom"
                        type="button"
                        className={`app-sidebar__item${
                          expanded && !collapsed ? " is-expanded-parent" : ""
                        }${activeParent && collapsed ? " is-active" : ""}`}
                        aria-expanded={expanded}
                        title={collapsed ? item.label : undefined}
                        onClick={() => toggleGroup(item.id)}
                      >
                        <span className="app-sidebar__item-main">
                          <Icon size={18} className="app-sidebar__item-icon" />
                          <span className="app-sidebar__item-label">
                            {item.label}
                          </span>
                        </span>
                        <ChevronDown
                          size={15}
                          className={`app-sidebar__chevron${
                            expanded ? " is-expanded" : ""
                          }`}
                        />
                      </Button>

                      {expanded && (
                        <div className="app-sidebar__submenu">
                          {item.children.map((sub) => (
                            <NavLink
                              key={sub.id}
                              to={sub.path}
                              onClick={() => setMobileOpen(false)}
                              className={({ isActive }) =>
                                `app-sidebar__subitem${
                                  isActive ? " is-active" : ""
                                }`
                              }
                            >
                              {sub.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.id}
                    to={item.path ?? "/dashboard"}
                    end={item.path === "/dashboard"}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `app-sidebar__item${isActive || item.activePaths?.includes(location.pathname) ? " is-active" : ""}`
                    }
                  >
                    <span className="app-sidebar__item-main">
                      <Icon size={18} className="app-sidebar__item-icon" />
                      <span className="app-sidebar__item-label">
                        {item.label}
                      </span>
                    </span>
                    {badgeCount > 0 && (
                      <span className="app-sidebar__badge">
                        {badgeCount > 99 ? "99+" : badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="app-sidebar__footer">
          <div className="app-sidebar__divider" />
          <Button variant="custom"
            type="button"
            className="app-sidebar__item app-sidebar__logout"
            onClick={() => setConfirmLogout(true)}
            title={collapsed ? "Keluar" : undefined}
          >
            <span className="app-sidebar__item-main">
              <LogOut size={18} className="app-sidebar__item-icon" />
              <span className="app-sidebar__item-label">Keluar</span>
            </span>
          </Button>
        </div>
      </aside>

      {/* Panel Kanan: Header (Topbar) + Konten */}
      <div className="app-panel">
        <header className={`app-header${mobileBack ? " has-back" : ""}`}>
          <div className="app-header__left">
            {mobileBack && (
              <Link to={mobileBack} className="app-header__back" aria-label="Kembali">
                <ArrowLeft size={20} />
              </Link>
            )}
            <Button variant="custom"
              type="button"
              className="app-header__hamburger"
              aria-label="Buka menu navigasi"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </Button>

            <span className="app-header__title-mobile">{pageTitle}</span>

            <nav
              aria-label="Breadcrumb"
              className="app-header__breadcrumb"
            >
              {activeBreadcrumb.map((crumb, idx) => (
                <span
                  key={`${crumb}-${idx}`}
                  className="d-inline-flex align-items-center gap-2"
                >
                  {idx > 0 && (
                    <span className="app-header__breadcrumb-sep">&rsaquo;</span>
                  )}
                  <span className="app-header__breadcrumb-current">
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="app-header__right">
            <NotificationBell key={location.key} />

            <div className="app-header__vdivider" aria-hidden="true" />

            <div className="app-header__profile-wrap" ref={profileRef}>
              <Button variant="custom"
                type="button"
                className="app-header__profile-btn"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((prev) => !prev)}
              >
                <span className="app-header__avatar">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} />
                  ) : (
                    initials
                  )}
                </span>
                <span className="app-header__profile-info">
                  <span className="app-header__profile-name">
                    {user?.name ?? "Pengguna"}
                  </span>
                  <span className="app-header__profile-role">{roleLabel}</span>
                </span>
                <ChevronDown
                  size={16}
                  className="app-header__profile-chevron"
                />
              </Button>

              {dropdownPresence.mounted && (
                <>
                <div className="app-header__sheet-backdrop" aria-hidden="true" onClick={() => setProfileOpen(false)} />
                <div
                  className={`app-header__dropdown presence-dropdown ${
                    dropdownPresence.state === "entering" ? "is-entering" : "is-leaving"
                  }`}
                  role="menu"
                >
                  <div className="app-header__dropdown-header">
                    <div className="fw-semibold small text-truncate">
                      {user?.name ?? "Pengguna"}
                    </div>
                    <div className="app-header__dropdown-email">{user?.email}</div>
                    <div className="app-header__dropdown-roles">
                      {user?.roles?.map((role) => (
                        <span key={role}>{ROLE_LABELS[role as RoleCode] ?? role}</span>
                      ))}
                    </div>
                  </div>

                  <Link
                    to="/profil"
                    className="app-header__dropdown-item"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                  >
                    <UserRound size={15} />
                    <span>Profil</span>
                  </Link>

                  <Link
                    to="/change-password"
                    className="app-header__dropdown-item"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                  >
                    <LockKeyhole size={15} />
                    <span>Ganti Kata Sandi</span>
                  </Link>

                  <Button variant="custom"
                    type="button"
                    className="app-header__dropdown-item app-header__dropdown-item--danger"
                    role="menuitem"
                    onClick={() => { setProfileOpen(false); setConfirmLogout(true); }}
                  >
                    <LogOut size={15} />
                    <span>Keluar</span>
                  </Button>
                </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="app-content">
          <div key={location.pathname} className="route-fade">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
      <Modal
        open={confirmLogout}
        variant="start"
        title="Yakin ingin keluar dari perangkat ini?"
        description="Sesi Anda di perangkat lain tetap aktif."
        onClose={() => { if (!isLoggingOut) setConfirmLogout(false); }}
        footer={
          <>
            <Button variant="custom" type="button" className="app-logout-btn" disabled={isLoggingOut} onClick={() => setConfirmLogout(false)}>
              Batal
            </Button>
            <Button variant="custom" type="button" className="app-logout-btn app-logout-btn--danger" disabled={isLoggingOut} onClick={handleLogout}>
              {isLoggingOut ? "Keluar..." : "Keluar"}
            </Button>
          </>
        }
      />
      <Toaster />
    </div>
  );
};

export default MainLayout;
