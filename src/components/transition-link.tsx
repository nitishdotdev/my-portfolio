import { forwardRef } from "react";
import { Link, useNavigate, type LinkProps } from "react-router-dom";
import { navigateWithTransition } from "@/lib/route-navigation";

/** Router `Link` that slides between internal pages. Modified clicks and new-tab targets are untouched. */
export const TransitionLink = forwardRef<HTMLAnchorElement, LinkProps>(function TransitionLink(
  { onClick, to, target, ...rest },
  ref,
) {
  const navigate = useNavigate();
  return (
    <Link
      ref={ref}
      to={to}
      target={target}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          (target && target !== "_self") ||
          typeof to !== "string"
        ) {
          return;
        }
        event.preventDefault();
        navigateWithTransition(navigate, to);
      }}
    />
  );
});
