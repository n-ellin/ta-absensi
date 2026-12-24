import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, X } from "lucide-react";
import { ErrorText } from "../ErrorText";
import { SearchField } from "../SearchField";
import "./Dropdown.css";

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface DropdownBaseProps {
  options: DropdownOption[];
  searchable?: boolean;
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  variant?: "field" | "filter";
  filterLabel?: string;
  menuAlign?: "left" | "right";
  emptyText?: string;
  id?: string;
  className?: string;
  menuClassName?: string;
  name?: string;
  triggerRef?: (node: HTMLButtonElement | null) => void;
  onBlur?: () => void;
}

export interface SingleDropdownProps extends DropdownBaseProps {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export interface MultiDropdownProps extends DropdownBaseProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

export type DropdownProps = SingleDropdownProps | MultiDropdownProps;

function filterOptions(options: DropdownOption[], query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return options;
  return options.filter(({ label, description }) =>
    [label, description].some((text) => text?.toLowerCase().includes(term)),
  );
}

const MENU_EASE = [0.22, 1, 0.36, 1] as const;

export function Dropdown(props: DropdownProps) {
  const {
    options: allOptions,
    searchable = allOptions.length >= 6,
    label,
    placeholder = "Pilih opsi",
    error,
    helperText,
    disabled = false,
    variant = "field",
    filterLabel,
    menuAlign = "left",
    emptyText = "Tidak ada pilihan",
    id,
    className = "",
    menuClassName = "",
    name,
  } = props;

  const isMultiple = props.multiple === true;
  const shouldReduceMotion = useReducedMotion();

  const autoId = useId();
  const triggerId = id ?? autoId;
  const labelId = `${triggerId}-label`;
  const menuId = `${triggerId}-menu`;

  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const externalRef = props.triggerRef;
  const setTriggerRef = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    externalRef?.(node);
  }, [externalRef]);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const options = useMemo(
    () => searchable ? filterOptions(allOptions, query) : allOptions,
    [allOptions, query, searchable],
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const [internalSingle, setInternalSingle] = useState<string>(
    !isMultiple ? (props.defaultValue ?? "") : "",
  );
  const [internalMulti, setInternalMulti] = useState<string[]>(
    isMultiple ? (props.defaultValue ?? []) : [],
  );

  const singleValue = !isMultiple
    ? props.value !== undefined
      ? props.value
      : internalSingle
    : "";

  const multiValue = useMemo(() => {
    if (!isMultiple) return [];
    return props.value !== undefined ? props.value : internalMulti;
  }, [isMultiple, props.value, internalMulti]);

  const selectedOptions = useMemo(() => {
    if (isMultiple) {
      const selectedSet = new Set(multiValue);
      return allOptions.filter((opt) => selectedSet.has(opt.value));
    }
    return allOptions.filter((opt) => opt.value === singleValue);
  }, [isMultiple, multiValue, allOptions, singleValue]);

  const firstEnabledIndex = useMemo(
    () => options.findIndex((opt) => !opt.disabled),
    [options],
  );

  const findNextEnabledIndex = useCallback(
    (startIndex: number, direction: 1 | -1) => {
      if (options.length === 0) return -1;
      let idx = startIndex;
      for (let i = 0; i < options.length; i += 1) {
        idx = (idx + direction + options.length) % options.length;
        if (!options[idx]?.disabled) return idx;
      }
      return -1;
    },
    [options],
  );

  const openMenu = useCallback(() => {
    if (disabled) return;
    setOpen(true);
    const selectedIdx = options.findIndex(
      (opt) =>
        !opt.disabled &&
        (isMultiple ? multiValue.includes(opt.value) : opt.value === singleValue),
    );
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : firstEnabledIndex);
  }, [disabled, firstEnabledIndex, isMultiple, multiValue, options, singleValue]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const toggleMenu = useCallback(() => {
    if (disabled) return;
    if (open) {
      closeMenu(false);
    } else {
      openMenu();
    }
  }, [closeMenu, disabled, open, openMenu]);

  const updateMenuPosition = useCallback(() => {
    const el = containerRef.current;
    const menu = menuRef.current;
    if (!el || !menu) return;
    const rect = el.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const flip = below < Math.min(menu.scrollHeight, 280) && above > below;
    setMenuStyle({
      minWidth: rect.width,
      maxHeight: Math.max(120, Math.min(280, flip ? above : below)),
      top: flip ? "auto" : rect.bottom + 6,
      bottom: flip ? window.innerHeight - rect.top + 6 : "auto",
      left: menuAlign === "right"
        ? "auto"
        : Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(rect.width, menu.offsetWidth) - 8)),
      right: menuAlign === "right" ? Math.max(8, window.innerWidth - rect.right) : "auto",
      transformOrigin: flip ? "bottom center" : "top center",
    });
  }, [menuAlign]);

  // Top layer: menu tampil di atas tabel dan dialog, tanpa keluar dari <dialog> (isi di luarnya tidak bisa diklik).
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!open || !menu) return;
    if (!menu.matches(":popover-open")) menu.showPopover();
    updateMenuPosition();
    window.addEventListener("scroll", updateMenuPosition, true);
    window.addEventListener("resize", updateMenuPosition);
    return () => {
      window.removeEventListener("scroll", updateMenuPosition, true);
      window.removeEventListener("resize", updateMenuPosition);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeMenu(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [closeMenu, open]);

  useEffect(() => {
    if (open && searchable) searchRef.current?.focus({ preventScroll: true });
  }, [open, searchable]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, query]);

  const commitSingle = useCallback(
    (nextValue: string) => {
      if (props.multiple) return;
      if (props.value === undefined) {
        setInternalSingle(nextValue);
      }
      props.onChange?.(nextValue);
      closeMenu(true);
    },
    [closeMenu, props],
  );

  const toggleMultiOption = useCallback(
    (optionValue: string) => {
      if (!props.multiple) return;
      const exists = multiValue.includes(optionValue);
      const next = exists
        ? multiValue.filter((v) => v !== optionValue)
        : [...multiValue, optionValue];
      if (props.value === undefined) {
        setInternalMulti(next);
      }
      props.onChange?.(next);
    },
    [multiValue, props],
  );

  const handleSelectOption = useCallback(
    (option: DropdownOption) => {
      if (option.disabled) return;
      if (isMultiple) {
        toggleMultiOption(option.value);
      } else {
        commitSingle(option.value);
      }
    },
    [commitSingle, isMultiple, toggleMultiOption],
  );

  const handleRemoveTag = useCallback(
    (event: MouseEvent<HTMLButtonElement>, optionValue: string) => {
      event.stopPropagation();
      if (disabled || !props.multiple) return;
      const next = multiValue.filter((v) => v !== optionValue);
      if (props.value === undefined) {
        setInternalMulti(next);
      }
      props.onChange?.(next);
    },
    [disabled, multiValue, props],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;

    if (event.nativeEvent.isComposing) return;
    if (event.target === searchRef.current && [" ", "Home", "End"].includes(event.key)) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setActiveIndex((prev) =>
            findNextEnabledIndex(prev < 0 ? -1 : prev, 1),
          );
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setActiveIndex((prev) =>
            findNextEnabledIndex(prev < 0 ? 0 : prev, -1),
          );
        }
        break;
      }
      case "Home": {
        if (!open) return;
        event.preventDefault();
        setActiveIndex(firstEnabledIndex);
        break;
      }
      case "End": {
        if (!open) return;
        event.preventDefault();
        for (let i = options.length - 1; i >= 0; i -= 1) {
          if (!options[i]?.disabled) {
            setActiveIndex(i);
            break;
          }
        }
        break;
      }
      case "Enter":
      case " ": {
        if (!open) {
          event.preventDefault();
          openMenu();
          return;
        }
        event.preventDefault();
        if (activeIndex >= 0 && options[activeIndex]) {
          handleSelectOption(options[activeIndex]);
        }
        break;
      }
      case "Escape": {
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(true);
        }
        break;
      }
      case "Tab": {
        if (open) {
          closeMenu(false);
        }
        break;
      }
      default:
        break;
    }
  };

  const controlClasses = [
    "ui-dropdown__control",
    variant === "filter" ? "ui-dropdown__control--filter" : "",
    open ? "ui-dropdown__control--open" : "",
    error ? "ui-dropdown__control--error" : "",
    disabled ? "ui-dropdown__control--disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const hasMultiTags =
    isMultiple && variant === "field" && selectedOptions.length > 0;

  const renderDisplayValue = () => {
    if (variant === "filter") {
      const baseTitle = filterLabel ?? placeholder;
      if (isMultiple) {
        return (
          <span className="ui-dropdown__single-value">
            {selectedOptions.length > 0
              ? `${baseTitle} (${selectedOptions.length})`
              : baseTitle}
          </span>
        );
      }
      const selected = selectedOptions[0];
      return (
        <span className="ui-dropdown__single-value">
          {selected
            ? filterLabel
              ? `${filterLabel}: ${selected.label}`
              : selected.label
            : baseTitle}
        </span>
      );
    }

    if (isMultiple) {
      if (selectedOptions.length === 0) {
        return <span className="ui-dropdown__placeholder">{placeholder}</span>;
      }
      return (
        <AnimatePresence initial={false}>
          {selectedOptions.map((opt) => (
            <motion.span
              key={opt.value}
              layout={!shouldReduceMotion}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.14, ease: MENU_EASE }}
              className="ui-dropdown__tag"
            >
              <span className="ui-dropdown__tag-text">{opt.label}</span>
              <button
                type="button"
                className="ui-dropdown__tag-remove"
                onClick={(e) => handleRemoveTag(e, opt.value)}
                disabled={disabled}
                aria-label={`Hapus ${opt.label}`}
              >
                <X size={12} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
      );
    }

    const selected = selectedOptions[0];
    if (!selected) {
      return <span className="ui-dropdown__placeholder">{placeholder}</span>;
    }
    return <span className="ui-dropdown__single-value">{selected.label}</span>;
  };

  const chevronNode = (
    <motion.span
      className="ui-dropdown__chevron"
      animate={{ rotate: open ? 180 : 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.18, ease: MENU_EASE }
      }
    >
      <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
    </motion.span>
  );

  return (
    <div
      ref={containerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) props.onBlur?.();
      }}
      className={[
        "ui-dropdown",
        variant === "filter" ? "ui-dropdown--filter" : "mb-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {label && (
        <label
          id={labelId}
          htmlFor={triggerId}
          className="ui-dropdown__label"
        >
          {label}
        </label>
      )}

      {name && !isMultiple && (
        <input type="hidden" name={name} value={singleValue} />
      )}
      {name &&
        isMultiple &&
        multiValue.map((val) => (
          <input key={val} type="hidden" name={`${name}[]`} value={val} />
        ))}

      {hasMultiTags ? (
        <div
          className={controlClasses}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest(".ui-dropdown__tag-remove")) {
              return;
            }
            toggleMenu();
            triggerRef.current?.focus();
          }}
        >
          <div className="ui-dropdown__value-area">{renderDisplayValue()}</div>
          <button
            ref={setTriggerRef}
            id={triggerId}
            type="button"
            className="ui-dropdown__toggle-btn"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={menuId}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : placeholder}
            aria-invalid={!!error}
            onClick={(e) => {
              e.stopPropagation();
              toggleMenu();
            }}
            onKeyDown={handleKeyDown}
          >
            {chevronNode}
          </button>
        </div>
      ) : (
        <button
          ref={setTriggerRef}
          id={triggerId}
          type="button"
          className={controlClasses}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          aria-labelledby={label ? labelId : undefined}
          aria-invalid={!!error}
          onClick={toggleMenu}
          onKeyDown={handleKeyDown}
        >
          <span className="ui-dropdown__value-area">{renderDisplayValue()}</span>
          {chevronNode}
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            popover="manual"
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.16, ease: MENU_EASE }
            }
            style={menuStyle}
            className={[
              "ui-dropdown__menu",
              searchable ? "ui-dropdown__menu--searchable" : "",
              menuClassName,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {searchable && (
              <SearchField
                className="ui-dropdown__search"
                ref={searchRef}
                role="combobox"
                ariaLabel={filterLabel ? "Cari " + filterLabel : "Cari pilihan"}
                aria-controls={menuId}
                aria-expanded={open}
                aria-autocomplete="list"
                aria-activedescendant={options[activeIndex] ? menuId + "-" + activeIndex : undefined}
                autoComplete="off"
                value={query}
                onChange={(next) => {
                  setQuery(next);
                  setActiveIndex(filterOptions(allOptions, next).findIndex((item) => !item.disabled));
                }}
                onKeyDown={handleKeyDown}
              />
            )}
            <ul
              id={menuId}
              className="ui-dropdown__list"
              role="listbox"
              aria-multiselectable={isMultiple || undefined}
              aria-labelledby={label ? labelId : undefined}
              aria-label={label ? undefined : filterLabel ?? placeholder}
            >
              {options.length === 0 ? (
                <li className="ui-dropdown__empty">{query.trim() ? "Tidak ada hasil" : emptyText}</li>
              ) : (
                options.map((option, index) => {
                  const isSelected = isMultiple
                    ? multiValue.includes(option.value)
                    : singleValue === option.value;
                  const isActive = index === activeIndex;

                  const optionClasses = [
                    "ui-dropdown__option",
                    option.description ? "ui-dropdown__option--multiline" : "",
                    isActive ? "ui-dropdown__option--active" : "",
                    !isMultiple && isSelected
                      ? "ui-dropdown__option--single-selected"
                      : "",
                    isMultiple && isSelected
                      ? "ui-dropdown__option--multi-checked"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <li key={option.value} role="none">
                      <button
                        ref={(el) => {
                          optionRefs.current[index] = el;
                        }}
                        type="button"
                        role="option"
                        id={menuId + "-" + index}
                        tabIndex={searchable ? -1 : undefined}
                        onMouseDown={searchable ? (event) => event.preventDefault() : undefined}
                        aria-selected={isSelected}
                        disabled={option.disabled}
                        className={optionClasses}
                        onMouseEnter={() => {
                          if (!option.disabled) setActiveIndex(index);
                        }}
                        onClick={() => handleSelectOption(option)}
                        onKeyDown={handleKeyDown}
                      >
                        {isMultiple && (
                          <span
                            className={[
                              "ui-dropdown__checkbox",
                              isSelected ? "ui-dropdown__checkbox--checked" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            aria-hidden="true"
                          >
                            <AnimatePresence initial={false}>
                              {isSelected && (
                                <motion.span
                                  initial={
                                    shouldReduceMotion
                                      ? false
                                      : { scale: 0.5, opacity: 0 }
                                  }
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={
                                    shouldReduceMotion
                                      ? undefined
                                      : { scale: 0.5, opacity: 0 }
                                  }
                                  transition={{ duration: 0.12, ease: MENU_EASE }}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  <Check size={12} strokeWidth={2.5} />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </span>
                        )}

                        <span className="ui-dropdown__option-content">
                          <span className="ui-dropdown__option-label">
                            {option.label}
                          </span>
                          {option.description && (
                            <span className="ui-dropdown__option-desc">
                              {option.description}
                            </span>
                          )}
                        </span>

                        {!isMultiple && isSelected && (
                          <motion.span
                            initial={
                              shouldReduceMotion
                                ? false
                                : { scale: 0.7, opacity: 0 }
                            }
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.14, ease: MENU_EASE }}
                            className="ui-dropdown__check"
                            aria-hidden="true"
                          >
                            <Check size={16} strokeWidth={2} />
                          </motion.span>
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {error ? (
        <ErrorText message={error} />
      ) : (
        helperText && (
          <p
            className="text-muted small mt-1 mb-0"
            style={{ fontSize: "0.75rem" }}
          >
            {helperText}
          </p>
        )
      )}
    </div>
  );
}
