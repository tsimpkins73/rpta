<?php

namespace Drupal\limacharlie_functions\Service;

/**
 * The Functions service. Provide functions to use in the whole site
 */
class Functions {

  /**
   *
   * Get terms using machine name, @return array
   *
   */
  public function _get_terms($vid) {
    if (empty($vid)) {
      array();
    }

    $terms = \Drupal::entityTypeManager()
      ->getStorage('taxonomy_term')
      ->loadTree($vid);

    // Exclude unpublished term
    foreach ($terms as $key => $term) {
      if ($term->status == "0") {
        unset($terms[$key]);
      }
    }

    // Return & Reorder key index
    return array_values($terms);
  }

  /**
   *
   *  Get term name, @return string
   *
   */
  public function _get_term_name($tid) {
    if (empty($tid)) {
      return "";
    }

    $current_language = \Drupal::languageManager()->getCurrentLanguage()->getId();
    $taxonomy_term = \Drupal\taxonomy\Entity\Term::load($tid);
    $translated_term = \Drupal::service('entity.repository')->getTranslationFromContext($taxonomy_term, $current_language);

    return $translated_term->getName();
  }


  /**
   *
   * Get terms Object using tids, @return array
   *
   */
  public function _get_terms_views($tids = array(), $view_mode = '') {
    if (empty($tids) || $view_mode == "") {
      return array();
    }

    // Get the terms and get a view render array
    $terms = \Drupal::entityTypeManager()
      ->getStorage('taxonomy_term')
      ->loadMultiple($tids);
    $view_builder = \Drupal::entityTypeManager()->getViewBuilder('taxonomy_term');

    $terms_views = array();
    foreach ($terms as $term) {
      $terms_views[] = $view_builder->view($term, $view_mode);
    }

    return $terms_views;
  }


  /**
   *
   * Get nids using content type, @return array
   * Created to cover most use cases.
   *
   */
  public function _get_nids($content_type, $conditions = array(), $sorts = array(), $range = array()) {
    if (empty($content_type)) {
      array();
    }

    $query = \Drupal::entityQuery('node');
    $query->condition('type', $content_type);
    $query->condition('status', 1);
    $query->accessCheck(TRUE);

    // Apply condition if any
    if (!empty($conditions)) {
      foreach ($conditions as $key => $condition) {
        $query->condition($key, $condition);
      }
    }

    // Apply sort if any
    if (!empty($sorts)) {
      foreach ($sorts as $key => $sort) {
        $query->sort($key, $sort);
      }
    }

    // Apply range if any
    if (!empty($range)) {
      $query->range($range[0], $range[1]);
    }

    // Execute query
    $nids = $query->execute();

    return $nids;
  }


  /**
   *
   * Get node Object using nids, @return array
   *
   */
  public function _get_nodes_views($nids = array(), $view_mode = "") {
    if (empty($nids) || $view_mode == "") {
      return array();
    }

    // Get the nodes and get a view render array
    $nodes = \Drupal::entityTypeManager()
      ->getStorage('node')
      ->loadMultiple($nids);
    $view_builder = \Drupal::entityTypeManager()->getViewBuilder('node');

    $nodes_views = array();
    foreach ($nodes as $node) {
      $nodes_views[] = $view_builder->view($node, $view_mode);
    }

    return $nodes_views;
  }

  /**
   *
   * Get block Object using block id, @return array
   *
   */
  public function _get_block_view($bid) {
    if (empty($bid)) {
      return array();
    }

    $block = \Drupal\block_content\Entity\BlockContent::load($bid);
    $render = [];

    if (!empty($block)) {
      $render = \Drupal::entityTypeManager()->getViewBuilder('block_content')->view($block);
    }

    return $render;
  }

  /**
   * Get clean field value
   * NOT MADE TO OUTPUT MULTIPLE VALUES
   *
   * @param $parent
   * @param $field
   *
   * @return mixed|string
   */
  public function _get_field_value($parent, $field) {

    $parent = \Drupal::service('entity.repository')->getTranslationFromContext($parent);

    if ($parent->hasField($field) && !$parent->get($field)->isEmpty()) {

      $field_type = $parent->get($field)->getFieldDefinition()->getType();

      $target = "value";
      if (in_array($field_type, array("link"))) {
        $target = "uri";
      } elseif (in_array($field_type, array("entity_reference", "image", "file"))) {
        $target = "target_id";
      }

      return $parent->get($field)->getValue()[0][$target];
    } else {
      return "";
    }
  }


  /**
   * Get clean field values, multiple
   *
   * @param $parent
   * @param $field
   *
   * @return array|mixed
   */
  public function _get_field_values($parent, $field) {

    $parent = \Drupal::service('entity.repository')->getTranslationFromContext($parent);
    $output = array();

    if ($parent->hasField($field) && !$parent->get($field)->isEmpty()) {

      $field_type = $parent->get($field)->getFieldDefinition()->getType();

      $target = "value";
      if (in_array($field_type, array("link"))) {
        $target = "uri";
      } elseif (in_array($field_type, array("entity_reference", "image", "file"))) {
        $target = "target_id";
      }

      // Get values using the right target
      foreach ($parent->get($field)->getValue() as $value) {
        $output[] = $value[$target];
      }

      return $output;
    } else {
      return $output;
    }

  }
}
