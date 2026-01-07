<?php

use Drupal\node\NodeInterface;

function rptalliance_partners_listing(array $settings, \Drupal\Core\Entity\EntityBase $entity) {

  $output = [
    'partner' => [],
  ];

  // Get the nodes and get a view render array
  $query = \Drupal::entityQuery('node');
  $query->condition('status', NodeInterface::PUBLISHED);
  $query->accessCheck(TRUE);
  $query->condition('type', 'partners')->addTag('distinct');
  $entity_ids = $query->execute();

  if (!empty($entity_ids)) {
    $output['nodes'] = \Drupal::service('limacharlie_functions')->_get_nodes_views($entity_ids, 'teaser');
  }

  return $output;

}

function rptalliance_partners_listing_settings() {
  return array();
}

function rptalliance_partners_listing_cache_tags() {
  return ['node_list', 'node_list:partners'];
}
