/**
 * Accessibility behaviour for the header and links.
 *
 * Loaded after custom.js (see inc/scripts.php). Plain ES5 + jQuery 1.10, no build step.
 *
 * 1. Desktop sub-menus use the disclosure pattern: a toggle button with
 *    aria-expanded next to each parent link. Closed sub-menus are hidden from
 *    screen readers and the tab order by CSS (assets/css/a11y.css).
 *    The mobile menu button keeps aria-expanded in sync and handles focus.
 * 2. Links that open a new tab get "(opens in a new tab)" for screen readers
 *    (templates add it server-side where they can; this covers editor content
 *    and anything added by plugins).
 * 3. Order Now button: custom.js still opens/closes the panel; this keeps
 *    aria-expanded and the button's name in sync, closes on Esc (focus back
 *    to the button) and when keyboard focus leaves the panel.
 */
(function ($) {
	'use strict';

	var NEW_TAB_TEXT = ' (opens in a new tab)';
	var SR_CLASS = 'screen-reader-text';
	var KEY_ESC = 27, KEY_TAB = 9;

	function isEsc(e) { return e.key === 'Escape' || e.key === 'Esc' || e.which === KEY_ESC; }
	function isTab(e) { return e.key === 'Tab' || e.which === KEY_TAB; }

	// Visible link text without any screen-reader-only notes.
	function linkLabel($a) {
		var $clone = $a.clone();
		$clone.find('.new-tab-note, .' + SR_CLASS + ', .sr-only').remove();
		return $.trim($clone.text()) || $.trim($a.attr('aria-label') || '');
	}

	/* ------------------------------------------------------------------
	 * 2. New-tab notice
	 * ------------------------------------------------------------------ */
	function markNewTabLinks(root) {
		$(root || document).find('a[target="_blank"]').each(function () {
			var $a = $(this);
			var aria = $a.attr('aria-label');
			if (!$a.find('.new-tab-note').length && !/new (tab|window)/i.test(aria || '')) {
				if (aria) {
					// aria-label overrides the content, so the note has to go in the label.
					$a.attr('aria-label', aria + NEW_TAB_TEXT);
				} else {
					$a.append('<span class="' + SR_CLASS + ' new-tab-note">' + NEW_TAB_TEXT + '</span>');
				}
			}
			var rel = $a.attr('rel') || '';
			if (!/\bnoopener\b/.test(rel)) { $a.attr('rel', $.trim(rel + ' noopener')); }
		});
	}

	/* ------------------------------------------------------------------
	 * 1a. Desktop sub-menus (disclosure buttons)
	 * The buttons are display:none below 768px, where the sub-menus are
	 * simply listed inside the open burger menu.
	 * ------------------------------------------------------------------ */
	function initSubmenus() {
		var $items = $('#primary-menu > li.menu-item-has-children');

		function close($li, returnFocus) {
			$li.removeClass('submenu-open');
			var $btn = $li.children('.submenu-toggle').attr('aria-expanded', 'false');
			if (returnFocus) { $btn.trigger('focus'); }
		}

		$items.each(function (i) {
			var $li = $(this);
			var $link = $li.children('a').first();
			var $sub = $li.children('ul.sub-menu').first();
			if (!$sub.length || $li.children('.submenu-toggle').length) { return; }

			var id = $sub.attr('id') || ('primary-submenu-' + (i + 1));
			$sub.attr('id', id);

			var $btn = $('<button type="button" class="submenu-toggle" aria-expanded="false"></button>')
				.attr('aria-controls', id)
				.append($('<span class="' + SR_CLASS + '"></span>').text(linkLabel($link) + ' submenu'));
			$link.after($btn);

			$btn.on('click', function () {
				var open = !$li.hasClass('submenu-open');
				$items.not($li).each(function () { close($(this), false); });
				$li.toggleClass('submenu-open', open);
				$btn.attr('aria-expanded', open ? 'true' : 'false');
			});

			// Mouse hover also shows the sub-menu (CSS :hover), so the toggle has
			// to say it is expanded whenever the sub-menu is actually showing.
			var syncHover = function () {
				var sub = $li.children('ul')[0];
				var cs = sub && window.getComputedStyle(sub);
				var shown = !!cs && $li.is(':hover') && cs.display !== 'none' && cs.visibility !== 'hidden';
				$btn.attr('aria-expanded', (shown || $li.hasClass('submenu-open')) ? 'true' : 'false');
			};
			$li.on('mouseenter', function () { setTimeout(syncHover, 50); setTimeout(syncHover, 400); });
			$li.on('mouseleave', function () { setTimeout(syncHover, 0); });

			// Esc closes and returns focus to the toggle.
			$li.on('keydown', function (e) {
				if (isEsc(e) && $li.hasClass('submenu-open')) {
					e.preventDefault();
					close($li, true);
				}
			});

			// Close when focus leaves the menu item.
			$li.on('focusout', function (e) {
				var next = e.relatedTarget;
				if (next && !$.contains(this, next)) { close($li, false); }
			});
		});

		// Click outside closes any open sub-menu.
		$(document).on('click', function (e) {
			$items.filter('.submenu-open').each(function () {
				if (!$.contains(this, e.target)) { close($(this), false); }
			});
		});
	}

	/* ------------------------------------------------------------------
	 * 1b. Mobile menu button
	 * custom.js toggles the .open classes; this keeps aria-expanded in sync,
	 * moves focus into the menu, keeps Tab inside it while open and closes
	 * it on Esc.
	 * ------------------------------------------------------------------ */
	function initMobileMenu() {
		var $toggle = $('#site-navigation .menu-toggle');
		var $nav = $('#site-navigation');
		var $menu = $('#primary-menu');
		if (!$toggle.length || !$menu.length) { return; }

		function isOpen() { return $nav.hasClass('open') && $toggle.is(':visible'); }

		// Delegated like custom.js's handler and bound after it, so it runs after.
		$(document).on('click', '#site-navigation .menu-toggle', function (e) {
			var open = $nav.hasClass('open');
			$toggle.attr('aria-expanded', open ? 'true' : 'false');
			// Move focus in when opened from the keyboard or a screen reader
			// (click with detail 0). A mouse/touch tap leaves focus alone, so
			// those users don't get the link focus outline they never had.
			var fromKeyboard = !e.originalEvent || !e.originalEvent.detail;
			if (open && fromKeyboard) {
				setTimeout(function () {
					var first = $menu.find('a')[0];
					// preventScroll: the menu is still expanding.
					if (first) { first.focus({ preventScroll: true }); }
				}, 60);
			}
		});

		$(document).on('keydown', function (e) {
			if (!isOpen()) { return; }
			if (isEsc(e)) {
				e.preventDefault();
				$toggle.trigger('click').trigger('focus');
				return;
			}
			if (isTab(e)) {
				var $links = $menu.find('a:visible');
				var first = $toggle[0];
				var last = $links.last()[0];
				var active = document.activeElement;
				if (e.shiftKey && active === first) {
					e.preventDefault(); if (last) { last.focus(); }
				} else if (!e.shiftKey && active === last) {
					e.preventDefault(); first.focus();
				} else if (!$.contains($menu[0], active) && active !== first) {
					e.preventDefault(); first.focus();
				}
			}
		});
	}

	/* ------------------------------------------------------------------
	 * 3. Order Now
	 * ------------------------------------------------------------------ */
	function initOrderNow() {
		var $wrap = $('.orderNowInfo');
		var $btn = $wrap.find('.orderNowBtn');
		if (!$btn.length) { return; }
		var $name = $btn.find('.order-now-name');

		function isOpen() { return $wrap.hasClass('open'); }

		function sync() {
			var open = isOpen();
			$btn.attr('aria-expanded', open ? 'true' : 'false');
			// Visible label switches to "CLOSE"; keep the name matching it.
			$name.text(open ? 'Close order options' : 'Order now');
		}

		function close(returnFocus) {
			if (!isOpen()) { return; }
			$btn.trigger('click'); // custom.js does the closing
			if (returnFocus) { $btn.trigger('focus'); }
		}

		// Delegated like custom.js's handler and bound after it, so it runs after.
		$(document).on('click', '.orderNowInfo .orderNowBtn', sync);

		$wrap.on('keydown', function (e) {
			if (isEsc(e) && isOpen()) {
				e.preventDefault();
				close(true);
			}
		});

		// Close when keyboard focus moves somewhere outside the button and panel.
		$wrap.on('focusout', function (e) {
			var next = e.relatedTarget;
			if (next && !$.contains($wrap[0], next)) { close(false); }
		});

		sync();
	}

	$(function () {
		markNewTabLinks(document);
		initSubmenus();
		initMobileMenu();
		initOrderNow();
	});

	// Expose for content injected later (e.g. third-party embeds).
	window.midwoodMarkNewTabLinks = markNewTabLinks;
})(jQuery);
