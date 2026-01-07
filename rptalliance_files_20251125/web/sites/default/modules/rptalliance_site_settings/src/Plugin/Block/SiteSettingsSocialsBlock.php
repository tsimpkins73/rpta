<?php

namespace Drupal\rptalliance_site_settings\Plugin\Block;

use Drupal;
use Drupal\Core\Block\BlockBase;

/**
 * Provides a block with urls.
 *
 * @Block(
 *   id = "SiteSettingsSocialsBlock",
 *   admin_label = @Translation("Socials"),
 * )
 */
class SiteSettingsSocialsBlock extends BlockBase {

  /**
   * {@inheritdoc}
   */
  public function defaultConfiguration() {
    return ['label_display' => FALSE];
  }

  /**
   * {@inheritdoc}
   */
  public function getCacheTags() {
    return ["site-settings"];
  }

  /**
   * {@inheritdoc}
   */
  public function build() {

    $langcode = \Drupal::languageManager()->getCurrentLanguage()->getId();
    $language_is_default = (Drupal::languageManager()->getDefaultLanguage()->getId() == $langcode);
    $config = ($language_is_default) ? \Drupal::config('rptalliance_site_settings.config') : Drupal::languageManager()->getLanguageConfigOverride($langcode, 'rptalliance_site_settings.config');

    $socials = [];
    foreach (["instagram_url", "twitter_url", "facebook_url", "linkedin_url"] as $key => $field) {
      $nice_name = str_replace("_url", "", $field);
      $socials[$nice_name] = $config->get($field);
    }

    if (array_filter($socials)) {
      return array(
        '#theme' => "socials_block",
        '#language' => \Drupal::languageManager()->getCurrentLanguage()->getName(),
        '#socials' => $socials,
      );
    }
  }
}
