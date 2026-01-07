<?php

namespace Drupal\rptalliance_formatters\Plugin\Field\FieldFormatter;

use Drupal\Core\Field\FieldItemListInterface;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Link;
use Drupal\Core\Url;
use Drupal\link\LinkItemInterface;
use Drupal\link\Plugin\Field\FieldFormatter\LinkFormatter;
use Drupal\Core\Render\Markup;

/**
 * Plugin implementation of the 'link' formatter.
 *
 * @FieldFormatter(
 *   id = "RPTLinkFormatter",
 *   label = @Translation("RPT Alliance - Link handling"),
 *   weight = "10",
 *   field_types = {
 *     "string",
 *   }
 * )
 */
class RPTLinkFormatter extends LinkFormatter {

  /**
   * {@inheritdoc}
   */
  public static function defaultSettings() {
    return [
      'target' => '',
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function settingsForm(array $form, FormStateInterface $form_state) {
    $elements = parent::settingsForm($form, $form_state);

    $elements['target'] = [
      '#type' => 'checkbox',
      '#title' => t('Open link in new window'),
      '#return_value' => '_blank',
      '#default_value' => $this->getSetting('target'),
    ];

    return $elements;
  }

  /**
   * {@inheritdoc}
   */
  public function settingsSummary() {
    $summary = [];

    $settings = $this->getSettings();

    if (!empty($settings['target'])) {
      $summary[] = t('Open link in new window');
    }

    return $summary;
  }

  /**
   * {@inheritdoc}
   */
  public function viewElements(FieldItemListInterface $items, $langcode) {
    $element = [];
    $settings = $this->getSettings();

    /*
     * @var $item \Drupal\link\LinkItemInterface
     */
    foreach ($items as $delta => $item) {
      $entity = $item->getEntity();
      $type = \Drupal::service('limacharlie_functions')->_get_field_value($entity, "field_social_media");

      $values = $item->getValue();
      $url = parse_url($values["value"]);
      $target = $this->getSetting('target');

      if ($type == "Email") {
        $url = "mailto:" . $values["value"];

        $element[$delta] = array(
          "#markup" => '<a href="' . $url . '" target="' . $target . '"></a>',
        );
      } else {
        if (empty($url['scheme'])) {
          $url = "http://" . $values["value"];
        } else {
          $url = $values["value"];
        }

        $element[$delta] = array(
          "#markup" => '<a href="' . $url . '" target="' . $target . '"></a>',
        );
      }
    }

    return $element;
  }
}
