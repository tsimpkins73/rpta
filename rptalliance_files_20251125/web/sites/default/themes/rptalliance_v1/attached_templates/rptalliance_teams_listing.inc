<?php

use Drupal\node\NodeInterface;
use \Drupal\Core\Entity\EntityInterface;
use \Drupal\Core\Entity\Display\EntityViewDisplayInterface;

function rptalliance_teams_listing(array $settings, \Drupal\Core\Entity\EntityBase $entity) {

  $output = [
    'partner' => [],
    'teams' => []
  ];

  // Get the nodes and get a view render array
  $query = \Drupal::entityQuery('node');
  $query->condition('status', NodeInterface::PUBLISHED);
  $query->accessCheck(TRUE);
  $query->condition('type', 'team')->addTag('distinct');
  $query->sort("field_weight", 'ASC');
  $entity_ids = $query->execute();

  if (!empty($entity_ids)) {
    $nodes = \Drupal::entityTypeManager()->getStorage('node')->loadMultiple($entity_ids);
    $view_builder = \Drupal::entityTypeManager()->getViewBuilder('node');
    $views = [];

    foreach ($nodes as $node) {
      $views[] = $view_builder->view($node, "teaser");
    }

    $columns = [];
    if (!empty($views)) {
      $columns = [
        array_slice($views, 0, ceil(count($views) / 2)),
        array_slice($views, ceil(count($views) / 2))
      ];
    }

    $output['teams'] = $columns;
  }

  return $output;

}

function rptalliance_teams_listing_settings() {
  return array();
}

function rptalliance_teams_listing_cache_tags() {
  return ['node_list', 'node_list:team'];
}
