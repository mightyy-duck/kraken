"use client";

import React, { forwardRef, useMemo } from "react";
import { useInput, InputProps } from "@heroui/react";
import { X } from "lucide-react";

import { cn } from "@/utils/cn";

// --- Component ---
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  const {
    Component,
    label,
    domRef,
    isClearable,
    startContent,
    endContent,
    errorMessage,
    description,
    getBaseProps,
    getLabelProps,
    getInputProps,
    getInputWrapperProps,
    getDescriptionProps,
    getErrorMessageProps,
    getClearButtonProps,
  } = useInput({ ...props, ref });

  const { value } = getInputProps();
  const hasValue = String(value || "").length > 0;

  // Handling the footer of the input (clear button vs. footer content)
  const end = useMemo(() => {
    if (hasValue && isClearable) {
      return (
        <span
          {...getClearButtonProps()}
          className="cursor-pointer opacity-100 transition-opacity"
        >
          {endContent || (
            <X
              className="text-red-700 dark:text-red-500 hover:scale-120"
              size={16}
              strokeWidth={3}
            />
          )}
        </span>
      );
    }

    return endContent;
  }, [isClearable, getClearButtonProps, endContent]);

  return (
    <Component
      // 1. getBaseProps() ALREADY includes props.classNames.base
      // Just merge your root className here.
      {...getBaseProps()}
      className={cn("w-full h-fit", props.className)}
    >
      {label && (
        <label
          {...getLabelProps()}
          className="mb-1.5 ml-0.5 block text-sm font-medium text-default-700"
        >
          {label}
        </label>
      )}

      {/* 2. getInputWrapperProps() ALREADY includes props.classNames.inputWrapper */}
      <div
        role="none"
        {...getInputWrapperProps()}
        className={cn(
          "relative w-full inline-flex flex-row items-center px-3 gap-2",
          "h-8 min-h-8 rounded-sm transition-all duration-200",
          "bg-default-100 hover:bg-default-100 focus-within:ring-2 focus-within:ring-teal-500 dark:focus-within:ring-cyan-600 focus-within:bg-default-100",
          "dark:bg-default-50 dark:hover:bg-default-100",
          // This merges the prop classNames.inputWrapper AFTER the defaults
          props.classNames?.inputWrapper,
        )}
        onClick={() => domRef.current?.focus()}
      >
        {startContent && (
          <div className="flex-shrink-0 text-default-400">{startContent}</div>
        )}

        <input
          {...getInputProps()}
          className={cn(
            "w-full bg-transparent outline-none text-sm placeholder:text-default-400",
            props.classNames?.input, // Merges custom input styles
          )}
        />

        {end && <div className="flex-shrink-0 text-default-400">{end}</div>}
      </div>

      {/* 3. Handle Helper Text */}
      {errorMessage ? (
        <div
          {...getErrorMessageProps()}
          className="mt-1 text-xs text-danger font-medium"
        >
          {errorMessage as React.ReactNode}
        </div>
      ) : description ? (
        <div
          {...getDescriptionProps()}
          className="mt-1 text-xs text-default-400"
        >
          {description}
        </div>
      ) : null}
    </Component>
  );
});

Input.displayName = "Input";

export default Input;
