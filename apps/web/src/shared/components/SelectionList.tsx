import { useState, useEffect } from "react";
import { css } from "@emotion/react";

// 피그마에서 가져온 이미지 URL (모든 화면에서 동일)
const imgArrowDropDown = "https://www.figma.com/api/mcp/asset/bc11875e-3394-4f65-a915-177aecf74223";
const imgArrowDropUp = "https://www.figma.com/api/mcp/asset/e7cb48ba-ddbb-4782-bc15-5f65c5c48283";

export type FieldStatus = "default" | "focused" | "valid" | "invalid" | "empty";

interface SelectionListProps {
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
  compact?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  openDropdownRef?: React.MutableRefObject<(() => void) | null>;
  onClose?: () => void;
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

const selectInputStyle = (status: FieldStatus, hasValue: boolean, isOpen: boolean) => css`
  ${inputBaseStyle}
  padding-right: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  ${isOpen || (status === "focused" && hasValue)
    ? `
    border-color: #c4d9fc;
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
  color: #cacaca;
  pointer-events: none;
  transition: color 0.2s;
  ${isFocused || hasValue ? "color: #cacaca;" : ""}
`;

const selectArrowStyle = (isOpen: boolean) => css`
  position: absolute;
  right: 7px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;

  img {
    width: 10px;
    height: 5px;
    object-fit: contain;
  }
`;

export function SelectionList({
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
  compact = false,
  onOpenChange,
  openDropdownRef,
  onClose
}: SelectionListProps) {
  const selectedOption = options.find((opt) => opt.value === value);
  const displayValue = selectedOption ? getDisplayValue(selectedOption.value) : "";

  const handleToggle = () => {
    if (onOpenChange) {
      onOpenChange(true);
    }
    onFocus();
  };

  useEffect(() => {
    if (openDropdownRef) {
      openDropdownRef.current = () => {
        if (onOpenChange) {
          onOpenChange(true);
        }
        onFocus();
      };
    }
  }, [openDropdownRef, onFocus, onOpenChange]);

  return (
    <div css={selectContainerStyle}>
      <div css={inputWrapperStyle}>
        <div css={selectInputStyle(status, hasValue, false)} onClick={handleToggle}>
          {displayValue || <span style={{ opacity: 0.5 }}>{placeholder}</span>}
        </div>
        {(isFocused || hasValue) && (
          <div css={floatingLabelStyle(status, hasValue, isFocused)}>{placeholder}</div>
        )}
        <div css={selectArrowStyle(false)} onClick={handleToggle}>
          <img src={imgArrowDropDown} alt="" />
        </div>
      </div>
    </div>
  );
}
