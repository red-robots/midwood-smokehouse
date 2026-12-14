<?php 
$banner = get_field('banner');
if($banner) { ?>
<div class="banner clear" role="region" aria-label="Page banner">
	<img src="<?php echo $banner['url'] ?>" alt="<?php echo esc_attr( $banner['title'] ) ?>" />
</div>
<?php } ?>