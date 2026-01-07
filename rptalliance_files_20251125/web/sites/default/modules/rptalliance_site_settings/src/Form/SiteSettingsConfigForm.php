<?php

/**
 * @file
 * Contains \Drupal\manager\Form\ProtectedContentTypesConfigForm.
 */

namespace Drupal\rptalliance_site_settings\Form;

use Drupal\Core\Cache\Cache;
use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Config\StorableConfigBase;
use Drupal\Core\Config\TypedConfigManager;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Language\LanguageInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Drupal\Core\Url;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\Request;

class SiteSettingsConfigForm extends ConfigFormBase {

  /**
   * Config settings.
   *
   * @var string
   */
  const SETTINGS = 'rptalliance_site_settings.config';

  /**
   * Language Manager.
   *
   * @var \Drupal\Core\Language\LanguageManagerInterface
   */
  protected $languageManager;

  /**
   * Language Manager.
   *
   * @var TypedConfigManager
   */
  protected $configDefinition;

  /**
   * Constructs a \Drupal\system\ConfigFormBase object.
   *
   * @param \Drupal\Core\Config\ConfigFactoryInterface $config_factory
   *   The factory for configuration objects.
   */
  public function __construct(ConfigFactoryInterface $config_factory, TypedConfigManager $config_definition, LanguageManagerInterface $language_manager) {
    parent::__construct($config_factory);
    $this->configDefinition = $config_definition;
    $this->languageManager = $language_manager;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('config.factory'),
      $container->get('config.typed'),
      $container->get('language_manager'),
    );
  }

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames() {
    return [
      static::SETTINGS,
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'rptalliance_site_settings_config';
  }

  public function getTitle(Request $request) {
    return $this->t('Site Settings Configuration');
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {

    // Translation is based on
    // https://wengerk.medium.com/drupal-8-how-to-translate-the-config-api-9b402f8f06bb

    $langcode = $this->languageManager->getCurrentLanguage()->getId();
    $language_is_default = ($this->languageManager->getDefaultLanguage()->getId() == $langcode);
    $languages_all = $this->languageManager->getLanguageSwitchLinks(LanguageInterface::TYPE_INTERFACE, Url::fromRoute('<current>'));

    $config = ($language_is_default) ? $this->config(static::SETTINGS) : $this->languageManager->getLanguageConfigOverride($langcode, static::SETTINGS);
    $config_definititon = $this->configDefinition->getDefinition(static::SETTINGS);

    // Define fields to use
    $fields = array_keys($config_definititon["mapping"]);
    //    $fields = array_filter($fields, function ($var) {
    //      return !(in_array($var, ["language"]) || str_starts_with($var, '_'));
    //    });

    $form['admin_infos_switcher'] = [
      '#type' => 'inline_template',
      '#template' => '{% trans %}These settings need to be set for each languages.<br/>Switch language to:{% endtrans %}
            {% for link in links %}
              {% if link.language.getId() == currentLanguage %}
                <strong>{{ link.title }}</strong>
              {% else %}
                <a href="{{ path(link.url.routeName,  link.url.routeParameters, {\'language\': link.language }) }}">{{ link.title }}</a>
              {% endif %}
              {% if not loop.last %}
                |
              {% endif %}
            {% endfor %}
        ',
      '#context' => [
        'links' => $languages_all ? $languages_all->links : '',
        'currentLanguage' => $langcode,
      ],
    ];

    $form['socials'] = [
      '#type' => 'details',
      '#title' => t('Social Media Platforms'),
      '#open' => TRUE
    ];

    foreach (["instagram_url", "twitter_url", "facebook_url", "linkedin_url"] as $key => $field) {
      $form['socials'][$field] = [
        '#title' => $config_definititon["mapping"][$field]["label"],
        '#type' => 'textfield',
        '#default_value' => $config->get($field),
      ];
    }

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    parent::validateForm($form, $form_state);
  }


  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {


    $langcode = $this->languageManager->getCurrentLanguage()->getId();
    $language_is_default = ($this->languageManager->getDefaultLanguage()->getId() == $langcode);
    $config = ($language_is_default) ? $this->config(static::SETTINGS) : $this->languageManager->getLanguageConfigOverride($langcode, static::SETTINGS);
    $config_definititon = $this->configDefinition->getDefinition(static::SETTINGS);

    // Define fields to use
    $fields = array_keys($config_definititon["mapping"]);
    $fields = array_filter($fields, function ($var) {
      return !(in_array($var, ["language"]) || str_starts_with($var, '_'));
    });

    // Update and save config
    foreach ($fields as $key => $field) {
      $config->set($field, $form_state->getValue($field));
    }
    $config->save();

    // Invalidate librairies cache to add the correct API Key
    \Drupal::service('library.discovery')->clearCachedDefinitions();

    // Clear cache tags
    Cache::invalidateTags(["site-settings"]);

    parent::submitForm($form, $form_state);
  }

}
