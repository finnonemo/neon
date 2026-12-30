import type * as React from "react"

type Field = HTMLInputElement | HTMLTextAreaElement
type Handlers = Pick<React.DOMAttributes<Field>, "onPointerDown" | "onClick" | "onBlur">

// Core's text fields look one way while they are edited after a tap or a click (Active) and another
// when they are reached from the keyboard (Focus). A browser calls both :focus-visible, so a press
// marks the field data-pressed until it loses focus. A press on the field's label reaches it as a click.
export function fieldPress(props: { [K in keyof Handlers]?: unknown }): Handlers {
  const { onPointerDown, onClick, onBlur } = props as Handlers
  return {
    onPointerDown(event) {
      event.currentTarget.dataset.pressed = ""
      onPointerDown?.(event)
    },
    onClick(event) {
      event.currentTarget.dataset.pressed = ""
      onClick?.(event)
    },
    onBlur(event) {
      delete event.currentTarget.dataset.pressed
      onBlur?.(event)
    },
  }
}
