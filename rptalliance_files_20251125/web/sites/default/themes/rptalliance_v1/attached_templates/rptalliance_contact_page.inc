<?php

function rptalliance_contact_page(array $settings, \Drupal\Core\Entity\EntityBase $entity) {

  $current_language = \Drupal::languageManager()->getCurrentLanguage()->getId();

  $output = [
    'form' => FALSE,
    'hero_text' => !empty($settings["hero_text"]) ? $settings["hero_text"]["value"] : "",
  ];

  $form = \Drupal::formBuilder()->getForm('Drupal\rptalliance_contact\Form\RptAllianceContactForm');
  $output['form'] = $form;

  return $output;
}

function rptalliance_contact_page_settings() {
  return array(
    'hero_text' => array(
      '#type' => 'text_format',
      '#title' => t('Text in top page'),
    ),
  );
}

