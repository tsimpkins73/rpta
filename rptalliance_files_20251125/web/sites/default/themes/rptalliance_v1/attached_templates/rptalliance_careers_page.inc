<?php

function rptalliance_careers_page(array $settings, \Drupal\Core\Entity\EntityBase $entity) {

  $current_language = \Drupal::languageManager()->getCurrentLanguage()->getId();

  $output = [
    'form' => FALSE,
  ];

  $form = \Drupal::formBuilder()->getForm('Drupal\rptalliance_contact\Form\RptAllianceCareerForm');
  $output['form'] = $form;

  return $output;
}

