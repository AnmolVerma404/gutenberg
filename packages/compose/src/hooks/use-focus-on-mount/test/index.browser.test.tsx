import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { useState } from '@wordpress/element';
import { useFocusOnMount } from '../';

function FocusContainer( {
	focusOnMount = 'firstElement',
	step = 0,
	unrelated = 0,
	autoFocusChild = false,
}: {
	focusOnMount?: useFocusOnMount.Mode;
	step?: number;
	unrelated?: number;
	autoFocusChild?: boolean;
} ) {
	const ref = useFocusOnMount( focusOnMount, [ step ] );

	return (
		<div
			ref={ ref }
			tabIndex={ -1 }
			role="region"
			aria-label="Test container"
			data-unrelated={ unrelated }
		>
			<button type="button">First action { step }</button>
			<input
				type="text"
				aria-label={ `Input ${ step }` }
				// eslint-disable-next-line jsx-a11y/no-autofocus
				autoFocus={ autoFocusChild }
			/>
			<button type="button">Second action</button>
		</div>
	);
}

describe( 'useFocusOnMount', () => {
	it( 'focuses the container on mount and refocuses when dependencies change even if focus is already inside', async () => {
		const screen = await render(
			<FocusContainer focusOnMount step={ 0 } />
		);

		const container = page.getByRole( 'region', {
			name: 'Test container',
		} );
		await expect.element( container ).toHaveFocus();

		// Move focus to a button that remains mounted inside the container.
		const secondAction = page.getByRole( 'button', {
			name: 'Second action',
		} );
		await userEvent.click( secondAction );
		await expect.element( secondAction ).toHaveFocus();

		await screen.rerender( <FocusContainer focusOnMount step={ 1 } /> );
		await expect.element( container ).toHaveFocus();
	} );

	it( 'focuses the first tabbable element on mount and refocuses when dependencies change', async () => {
		const screen = await render(
			<FocusContainer focusOnMount="firstElement" step={ 0 } />
		);

		await expect
			.element( page.getByRole( 'button', { name: 'First action 0' } ) )
			.toHaveFocus();

		const secondAction = page.getByRole( 'button', {
			name: 'Second action',
		} );
		await userEvent.click( secondAction );
		await expect.element( secondAction ).toHaveFocus();

		await screen.rerender(
			<FocusContainer focusOnMount="firstElement" step={ 1 } />
		);
		await expect
			.element( page.getByRole( 'button', { name: 'First action 1' } ) )
			.toHaveFocus();
	} );

	it( 'focuses the first form input on mount and refocuses when dependencies change', async () => {
		const screen = await render(
			<FocusContainer focusOnMount="firstInputElement" step={ 0 } />
		);

		await expect
			.element( page.getByRole( 'textbox', { name: 'Input 0' } ) )
			.toHaveFocus();

		const secondAction = page.getByRole( 'button', {
			name: 'Second action',
		} );
		await userEvent.click( secondAction );
		await expect.element( secondAction ).toHaveFocus();

		await screen.rerender(
			<FocusContainer focusOnMount="firstInputElement" step={ 1 } />
		);
		await expect
			.element( page.getByRole( 'textbox', { name: 'Input 1' } ) )
			.toHaveFocus();
	} );

	it( 'preserves focus on an autoFocused descendant during initial mount', async () => {
		await render(
			<FocusContainer focusOnMount step={ 0 } autoFocusChild />
		);

		await expect
			.element( page.getByRole( 'textbox', { name: 'Input 0' } ) )
			.toHaveFocus();
	} );

	it( 'does not move focus on unrelated re-renders when dependencies have not changed', async () => {
		const screen = await render(
			<FocusContainer focusOnMount step={ 0 } unrelated={ 0 } />
		);

		const secondAction = page.getByRole( 'button', {
			name: 'Second action',
		} );
		await userEvent.click( secondAction );
		await expect.element( secondAction ).toHaveFocus();

		await screen.rerender(
			<FocusContainer focusOnMount step={ 0 } unrelated={ 1 } />
		);
		await expect.element( secondAction ).toHaveFocus();
	} );

	it( 'does not move focus when focusOnMount is false even when dependencies change', async () => {
		function Harness() {
			const [ step, setStep ] = useState( 0 );
			return (
				<>
					<button
						type="button"
						onClick={ () => setStep( ( s ) => s + 1 ) }
					>
						Advance
					</button>
					<FocusContainer focusOnMount={ false } step={ step } />
				</>
			);
		}

		await render( <Harness /> );

		const advanceButton = page.getByRole( 'button', { name: 'Advance' } );
		await userEvent.click( advanceButton );
		await expect.element( advanceButton ).toHaveFocus();
	} );
} );
