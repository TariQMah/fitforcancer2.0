import { useCallback, useRef } from 'react';
import type { KeyboardEvent } from 'react';

/**
 * Roving-tabindex keyboard behaviour for a group of buttons that act as a radio group.
 *
 * Arrow keys move focus and select the next or previous option (wrapping at the ends);
 * Home and End jump to the first and last option. Only the checked option — or the
 * first option when none is checked — is a Tab stop, so the group is a single Tab stop.
 */
export function useRadioGroupKeyboard<T>(
  options: readonly T[],
  checkedIndex: number,
  onSelect: (option: T) => void,
) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      const currentIndex = buttonRefs.current.findIndex(
        (button) => button === event.currentTarget,
      );
      if (currentIndex === -1) return;

      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (currentIndex + 1) % options.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (currentIndex - 1 + options.length) % options.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = options.length - 1;
      }
      if (nextIndex === null || nextIndex === currentIndex) return;

      event.preventDefault();
      onSelect(options[nextIndex]);
      buttonRefs.current[nextIndex]?.focus();
    },
    [options, onSelect],
  );

  const getButtonProps = useCallback(
    (index: number) => ({
      ref: (button: HTMLButtonElement | null) => {
        buttonRefs.current[index] = button;
      },
      tabIndex: index === (checkedIndex === -1 ? 0 : checkedIndex) ? 0 : -1,
      onKeyDown,
    }),
    [checkedIndex, onKeyDown],
  );

  return { getButtonProps };
}
