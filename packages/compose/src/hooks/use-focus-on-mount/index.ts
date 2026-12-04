import type { DependencyList } from 'react';
import { focus } from '@wordpress/dom';
import { useEffect, useRef } from '@wordpress/element';
import useRefEffect from '../use-ref-effect';

const EMPTY_DEPS: DependencyList = [];

/**
 * Determines focus behavior when the element mounts and optionally when
 * dependencies change.
 *
 * @param focusOnMount Behavioral mode. Defaults to `"firstElement"` which focuses the
 *                     first tabbable element within; `"firstInputElement"` focuses the
 *                     first value control within; `true` focuses the element itself;
 *                     `false` does nothing.
 * @param dependencies Optional dependency list. When any value changes while mounted,
 *                     focus is re-applied even if focus is already within the element.
 * @return Ref callback.
 *
 * @example
 * ```js
 * import { useFocusOnMount } from '@wordpress/compose';
 *
 * const WithFocusOnMount = () => {
 *     const ref = useFocusOnMount()
 *     return (
 *         <div ref={ ref }>
 *             <Button />
 *             <Button />
 *         </div>
 *     );
 * }
 * ```
 */
export function useFocusOnMount(
	focusOnMount: useFocusOnMount.Mode = 'firstElement',
	dependencies: DependencyList = EMPTY_DEPS
) {
	const focusOnMountRef = useRef( focusOnMount );
	const lastNodeRef = useRef< HTMLElement | null >( null );
	const prevDepsRef = useRef< DependencyList >( dependencies );

	/**
	 * Sets focus on a DOM element.
	 *
	 * @param target The DOM element to set focus to.
	 */
	const setFocus = ( target: HTMLElement ): void => {
		target.focus( {
			// When focusing newly mounted dialogs,
			// the position of the popover is often not right on the first render
			// This prevents the layout shifts when focusing the dialogs.
			preventScroll: true,
		} );
	};

	useEffect( () => {
		focusOnMountRef.current = focusOnMount;
	}, [ focusOnMount ] );

	useEffect( () => {
		return () => {
			lastNodeRef.current = null;
		};
	}, [] );

	return useRefEffect< HTMLElement >( ( node ) => {
		const isSameNode = lastNodeRef.current === node;
		const hasDepsChanged =
			prevDepsRef.current.length !== dependencies.length ||
			dependencies.some(
				( dep, index ) =>
					! Object.is( dep, prevDepsRef.current[ index ] )
			);
		const shouldRefocus = isSameNode && hasDepsChanged;

		lastNodeRef.current = node;
		prevDepsRef.current = dependencies;

		if ( focusOnMount === false ) {
			return;
		}

		if (
			! shouldRefocus &&
			node.contains( node.ownerDocument?.activeElement ?? null )
		) {
			return;
		}

		if (
			focusOnMount !== 'firstElement' &&
			focusOnMount !== 'firstInputElement'
		) {
			setFocus( node );
			return;
		}

		const timerId = setTimeout( () => {
			// For 'firstInputElement' mode, try to find a form input element first
			if ( focusOnMountRef.current === 'firstInputElement' ) {
				const formInput = node.querySelector< HTMLElement >(
					'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
				);

				if ( formInput ) {
					setFocus( formInput );
					return;
				}
			}

			// Fallback to the first tabbable element
			const firstTabbable = focus.tabbable.find( node )[ 0 ];
			if ( firstTabbable ) {
				setFocus( firstTabbable );
			}
		}, 0 );

		return () => {
			clearTimeout( timerId );
		};
	}, dependencies );
}

export namespace useFocusOnMount {
	export type Mode = boolean | 'firstElement' | 'firstInputElement';
}
