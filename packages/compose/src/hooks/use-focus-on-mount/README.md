# `useFocusOnMount`

Hook used to focus the element or its first tabbable/input element on mount, and optionally re-apply focus when dependencies change.

## Parameters

### `focusOnMount`

-   Type: `boolean | 'firstElement' | 'firstInputElement'`
-   Default: `'firstElement'`

Behavioral mode. `'firstElement'` focuses the first tabbable element within; `'firstInputElement'` focuses the first value control within; `true` focuses the element itself; `false` does nothing.

### `dependencies`

-   Type: `DependencyList`
-   Default: `[]`

Optional dependency list. When any value in `dependencies` changes while the element remains mounted, focus is re-applied even if focus is already within the element.

## Return Value

-   Type: `RefCallback< HTMLElement | null >`

A React ref callback that must be passed to the DOM element where the behavior should be attached.

## Usage

```jsx
import { useFocusOnMount } from '@wordpress/compose';

const WithFocusOnMount = () => {
	const ref = useFocusOnMount();
	return (
		<div ref={ ref }>
			<Button />
			<Button />
		</div>
	);
};
```
