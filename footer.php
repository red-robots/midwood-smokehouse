	</div><!-- #content -->

	<footer id="colophon" class="site-footer clear" role="contentinfo">
		<div class="wrapper">
			<?php  
			$partners_text = get_field('partners_text','option');
			$partners = get_field('partners','option');
			$facebook = get_field('facebook','option');
			$instagram = get_field('instagram','option');
			$twitter = get_field('twitter','option');
			?>

			<?php if ($instagram || $facebook || $twitter) { ?>
			<div class="social-links">
				<div class="wrap">
					<span class="social-info">
						<span class="followus">Follow Us</span>
						<?php if ($facebook) { ?>
						<a href="<?php echo $facebook ?>" target="_blank" rel="noopener" aria-label="Midwood Smokehouse on Facebook (opens in a new tab)"><i class="fab fa-facebook-square" aria-hidden="true"></i></a>
						<?php } ?>
						<?php if ($instagram) { ?>
						<a href="<?php echo $instagram ?>" target="_blank" rel="noopener" aria-label="Midwood Smokehouse on Instagram (opens in a new tab)"><i class="fab fa-instagram" aria-hidden="true"></i></a>
						<?php } ?>
						<?php if ($twitter) { ?>
						<a href="<?php echo $twitter ?>" target="_blank" rel="noopener" aria-label="Midwood Smokehouse on X (Twitter) (opens in a new tab)"><i class="fab fa-twitter-square" aria-hidden="true"></i></a>
						<?php } ?>
					</span>
					<img class="bg" src="<?php echo get_bloginfo("template_url") ?>/images/social-bg.png" alt="" aria-hidden="true" />
				</div>
			</div>
			<?php } ?>

			<div class="partners-section clear">
				<div class="wrapper">
					<?php if ($partners_text) { ?>
					<div class="partners-text text-center"><?php echo $partners_text ?></div>	
					<?php } ?>

					<?php if ($partners) { ?>
					<div class="partners fullwrap">
						<div class="flexrow">
							<?php foreach ($partners as $p) { 
							$a_id = $p['ID'];
							$attachment_link = get_field("attachment_link",$a_id); 
							?>
							<div class="info">
								<?php if ($attachment_link) { ?>
									<a href="<?php echo $attachment_link ?>" target="_blank" rel="noopener"><img src="<?php echo $p['url'] ?>" alt="<?php echo esc_attr( $p['title'] ) ?>" /><span class="screen-reader-text new-tab-note"> (opens in a new tab)</span></a>
								<?php } else { ?>
									<img src="<?php echo $p['url'] ?>" alt="<?php echo $p['title'] ?>" />
								<?php } ?>
							</div>	
							<?php } ?>
						</div>
					</div>
					<?php } ?>
				</div>
				<div class="siteby">Designed by <a href="https://bellaworksweb.com" target="_blank" rel="noopener">BW<span class="screen-reader-text new-tab-note"> (opens in a new tab)</span></a></div>
			</div>
		</div><!-- wrapper -->
		<div class="bottom"></div>
	</footer><!-- #colophon -->
</div><!-- #page -->

<?php wp_footer(); 
$active = get_field('toggle_on', 'option');
$is_turn_on = ( isset($active[0]) && $active[0] ) ? $active[0] : '';
if( $is_turn_on == 'turnon' && is_front_page() ) { ?>
<?php if(is_front_page()) { ?>
	<script type="text/javascript">
		jQuery(document).ready(function ($) {
			// Popup
			// Accessibility: name the dialog, mark it modal, and put focus
			// somewhere sensible after it closes (it opens on load, so there
			// is no earlier focus to return to). No visual change.
			$.colorbox({
				inline: true,
				href: ".ajax",
				returnFocus: false,
				onComplete: function () {
					$('#colorbox').attr({ 'aria-modal': 'true', 'aria-label': 'Special offer' });
				},
				onClosed: function () {
					var page = document.getElementById('page');
					if (page) {
						page.setAttribute('tabindex', '-1');
						page.focus({ preventScroll: true });
					}
				}
			});
		});
	</script>
<?php }} ?>

</body>
</html>
