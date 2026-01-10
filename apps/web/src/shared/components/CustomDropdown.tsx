import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { css } from "@emotion/react";

const imgArrowDropDown = "https://www.figma.com/api/mcp/asset/bc11875e-3394-4f65-a915-177aecf74223";
const imgArrowDropUp = "https://www.figma.com/api/mcp/asset/e7cb48ba-ddbb-4782-bc15-5f65c5c48283";
const imgLine = "https://www.figma.com/api/mcp/asset/3d84fc55-a1a3-413a-9856-f4be0c52d365";

export type FieldStatus = "default" | "focused" | "valid" | "invalid" | "empty";

interface CustomDropdownProps {
  value: string;
  options: Array<{ value: string; label: string }>;
  placeholder: string;
  status: FieldStatus;
  hasValue: boolean;
  isFocused: boolean;
  onChange: (value: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  getDisplayValue: (value: string) => string;
  allowSearch?: boolean;
  onSearchChange?: (query: string) => void;
  compact?: boolean; // 기수/파트처럼 작은 목록용
  onOpenChange?: (isOpen: boolean) => void; // 드롭다운 열림 상태 변경 콜백
  openDropdownRef?: React.MutableRefObject<(() => void) | null>; // 외부에서 드롭다운을 열 수 있는 ref
  fullScreen?: boolean; // 화면 전환 방식으로 표시할지 여부
}

const selectContainerStyle = css`
  position: relative;
  width: 100%;
`;

const inputWrapperStyle = css`
  position: relative;
  width: 100%;
`;

const inputBaseStyle = css`
  background-color: #f5f5f5;
  height: 36px;
  padding: 3px 20px;
  border-radius: 8px;
  width: 100%;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  box-sizing: border-box;
  border: 1px solid #eaeaea;
  transition: border-color 0.2s;
  caret-color: transparent;

  &::placeholder {
    color: #4b4b4b;
    opacity: 0.5;
  }

  &:focus {
    outline: none;
  }
`;

const selectInputStyle = (status: FieldStatus, hasValue: boolean, isOpen: boolean, allowSearch: boolean) => css`
  ${inputBaseStyle}
  padding-right: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  ${allowSearch ? "caret-color: #3c79de;" : ""}
  ${isOpen || (status === "focused" && hasValue)
    ? `
    border-color: #c4d9fc;
    padding-left: 11px;
    padding-right: 11px;
  `
    : ""}
  ${status === "invalid"
    ? `
    border-color: #f8c5c0;
  `
    : ""}
  ${status === "empty" && hasValue === false
    ? `
    border-color: #f8c5c0;
    opacity: 0.5;
  `
    : ""}
`;

const floatingLabelStyle = (status: FieldStatus, hasValue: boolean, isFocused: boolean) => css`
  position: absolute;
  left: 11px;
  top: -7px;
  background: linear-gradient(to top, #f5f5f5 49.99%, transparent 50%);
  padding: 0 4px;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 10px;
  line-height: 1.2;
  pointer-events: none;
  transition: color 0.2s;
  ${isFocused && hasValue
    ? `
    color: #80adf8;
  `
    : ""}
  ${!isFocused && hasValue
    ? `
    color: #cacaca;
  `
    : ""}
  ${status === "invalid"
    ? `
    color: #f18178;
  `
    : ""}
  ${status === "empty" && hasValue === false
    ? `
    color: #cacaca;
  `
    : ""}
`;

const selectArrowStyle = (isOpen: boolean) => css`
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 10px;
    height: 5px;
    object-fit: contain;
    transform: ${isOpen ? "rotate(180deg)" : "rotate(0deg)"};
    transition: transform 0.2s;
    position: absolute;
    left: 7px;
    top: 9px;
  }
`;

const dropdownStyle = (compact: boolean, fullScreen: boolean) => css`
  ${fullScreen
    ? `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100vw;
    height: 100vh;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #fafafa;
  `
    : `
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    z-index: 1000;
    background-color: #f5f5f5;
    border: 1px solid #eaeaea;
    width: 100%;
    max-width: none;
  `}
  border-radius: ${fullScreen ? "16px" : "8px"};
  max-height: ${compact ? "auto" : "300px"};
  overflow-y: ${compact ? "visible" : "auto"};
  overflow-x: hidden;
  display: flex;
  gap: 20px;
  padding: 20px;
  box-shadow: ${fullScreen ? "none" : "0px 2px 8px rgba(0, 0, 0, 0.1)"};
  ${fullScreen
    ? `
    width: 300px;
    max-width: 300px;
    background-color: #f5f5f5;
    border: 1px solid #eaeaea;
  `
    : ""}
`;

const dropdownListStyle = css`
  flex: 1 0 0;
  display: flex;
  flex-direction: column;
  gap: 0;
  min-height: 0;
  overflow-x: clip;
`;

const dropdownHeaderItemStyle = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0;
  margin-bottom: 8px;
`;

const dropdownHeaderTextStyle = css`
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  flex: 1 0 0;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const dropdownArrowUpStyle = css`
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const dropdownItemStyle = css`
  padding: 0;
  cursor: pointer;
  font-family: "Pretendard Variable", sans-serif;
  font-size: 12px;
  line-height: 1.4;
  color: #4b4b4b;
  text-align: left;
  background: none;
  border: none;
  height: 17px;
  display: flex;
  align-items: center;
  width: 100%;
  transition: background-color 0.1s;

  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
`;

const dropdownDividerStyle = css`
  height: 0;
  width: 100%;
  margin: 0;
  border: none;
  position: relative;

  img {
    width: 100%;
    height: 1px;
    object-fit: cover;
    display: block;
  }
`;

const dropdownScrollbarStyle = css`
  background-color: #eaeaea;
  height: 260px;
  overflow: clip;
  position: relative;
  border-radius: 2px;
  width: 4px;
  flex-shrink: 0;
`;

const dropdownScrollbarThumbStyle = css`
  background-color: #b3b3b3;
  height: 64px;
  left: 0;
  border-radius: 2px;
  top: 0;
  width: 4px;
  position: absolute;
`;

const searchInputStyle = css`
  ${inputBaseStyle}
  padding-left: 11px;
  padding-right: 11px;
  caret-color: #3c79de;
  cursor: text;
`;

export function CustomDropdown({
  value,
  options,
  placeholder,
  status,
  hasValue,
  isFocused,
  onChange,
  onFocus,
  onBlur,
  getDisplayValue,
  allowSearch = false,
  onSearchChange,
  compact = false,
  onOpenChange,
  openDropdownRef,
  fullScreen = false
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);

  // onOpenChange ref 업데이트
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  useEffect(() => {
    if (onOpenChangeRef.current) {
      onOpenChangeRef.current(isOpen);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery("");
        onBlur();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      if (allowSearch && inputRef.current) {
        inputRef.current.focus();
      }
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen, onBlur, allowSearch]);

  const filteredOptions = allowSearch
    ? options.filter((opt) =>
        getDisplayValue(opt.value).toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchQuery("");
    onBlur();
  };

  // 외부에서 드롭다운을 열 수 있도록 ref 제공
  useEffect(() => {
    if (openDropdownRef) {
      openDropdownRef.current = () => {
        if (!isOpen) {
          setIsOpen(true);
          onFocus();
        }
      };
    }
    return () => {
      if (openDropdownRef) {
        openDropdownRef.current = null;
      }
    };
  }, [isOpen, onFocus, openDropdownRef]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      onFocus();
    } else {
      setSearchQuery("");
      onBlur();
    }
  };

  const handleHeaderToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    setSearchQuery("");
    onBlur();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (onSearchChange) {
      onSearchChange(query);
    }
  };

  const selectedOption = options.find((opt) => opt.value === value);
  const displayValue = selectedOption ? getDisplayValue(selectedOption.value) : "";

  return (
    <div css={selectContainerStyle} ref={dropdownRef}>
      <div css={inputWrapperStyle}>
        {allowSearch && isOpen ? (
          <input
            ref={inputRef}
            css={searchInputStyle}
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={placeholder}
            onBlur={() => {
              setTimeout(() => {
                if (!isOpen) {
                  onBlur();
                }
              }, 200);
            }}
          />
        ) : (
          <div
            css={selectInputStyle(status, hasValue, isOpen, allowSearch)}
            onClick={handleToggle}
            onBlur={() => {
              setTimeout(() => {
                if (!isOpen) {
                  onBlur();
                }
              }, 200);
            }}
          >
            {displayValue || <span style={{ opacity: 0.5 }}>{placeholder}</span>}
          </div>
        )}
        {(isFocused || hasValue || isOpen) && (
          <div css={floatingLabelStyle(status, hasValue, isFocused || isOpen)}>
            {placeholder}
          </div>
        )}
        <div css={selectArrowStyle(isOpen)}>
          <img src={isOpen ? imgArrowDropUp : imgArrowDropDown} alt="" />
        </div>
      </div>
      {isOpen && (
        <>
          {fullScreen ? (
            createPortal(
              <div css={dropdownStyle(compact, fullScreen)}>
                <div css={dropdownListStyle}>
                  {selectedOption && !allowSearch && (
                    <>
                      <div css={dropdownHeaderItemStyle}>
                        <div css={dropdownHeaderTextStyle}>{getDisplayValue(selectedOption.value)}</div>
                        <div css={dropdownArrowUpStyle} onClick={handleHeaderToggle}>
                          <img src={imgArrowDropUp} alt="" />
                        </div>
                      </div>
                      <div css={dropdownDividerStyle}>
                        <img src={imgLine} alt="" />
                      </div>
                    </>
                  )}
                  {filteredOptions.length > 0 ? (
                    filteredOptions.map((option, index) => (
                      <div key={option.value}>
                        <button
                          type="button"
                          css={dropdownItemStyle}
                          onClick={() => handleSelect(option.value)}
                          onMouseDown={(e) => e.preventDefault()}
                        >
                          {getDisplayValue(option.value)}
                        </button>
                        {index < filteredOptions.length - 1 && (
                          <div css={dropdownDividerStyle}>
                            <img src={imgLine} alt="" />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div css={dropdownItemStyle} style={{ opacity: 0.5, cursor: "default" }}>
                      검색 결과가 없습니다
                    </div>
                  )}
                </div>
                {!compact && (
                  <div css={dropdownScrollbarStyle}>
                    <div css={dropdownScrollbarThumbStyle} />
                  </div>
                )}
              </div>,
              document.body
            )
          ) : (
            <div css={dropdownStyle(compact, fullScreen)}>
              <div css={dropdownListStyle}>
                {selectedOption && !allowSearch && (
                  <>
                    <div css={dropdownHeaderItemStyle}>
                      <div css={dropdownHeaderTextStyle}>{getDisplayValue(selectedOption.value)}</div>
                      <div css={dropdownArrowUpStyle} onClick={handleHeaderToggle}>
                        <img src={imgArrowDropUp} alt="" />
                      </div>
                    </div>
                    <div css={dropdownDividerStyle}>
                      <img src={imgLine} alt="" />
                    </div>
                  </>
                )}
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((option, index) => (
                    <div key={option.value}>
                      <button
                        type="button"
                        css={dropdownItemStyle}
                        onClick={() => handleSelect(option.value)}
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        {getDisplayValue(option.value)}
                      </button>
                      {index < filteredOptions.length - 1 && (
                        <div css={dropdownDividerStyle}>
                          <img src={imgLine} alt="" />
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div css={dropdownItemStyle} style={{ opacity: 0.5, cursor: "default" }}>
                    검색 결과가 없습니다
                  </div>
                )}
              </div>
              {!compact && (
                <div css={dropdownScrollbarStyle}>
                  <div css={dropdownScrollbarThumbStyle} />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
