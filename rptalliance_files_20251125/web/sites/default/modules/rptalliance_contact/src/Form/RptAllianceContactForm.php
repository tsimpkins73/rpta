<?php

namespace Drupal\rptalliance_contact\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Mail\MailManager;
use Drupal\Core\Render\Renderer;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Implements an example form.
 */
class RptAllianceContactForm extends FormBase {

  /**
   * @var MailManager $mail_manager
   */
  protected $mail_manager;

  /**
   * @var Renderer $renderer
   */
  protected $renderer;

  /**
   * Class constructor.
   */
  public function __construct(MailManager $mail_manager, Renderer $renderer) {
    $this->mail_manager = $mail_manager;
    $this->renderer = $renderer;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('plugin.manager.mail'),
      $container->get('renderer')
    );
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'rptalliance_contact_form';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    $form['first_name'] = [
      '#type' => 'textfield',
      '#title' => $this->t('First name'),
      '#placeholder' => $this->t('John'),
      "#required" => TRUE
    ];

    $form['last_name'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Last name'),
      '#placeholder' => $this->t('Doe'),
      "#required" => TRUE
    ];

    $form['phone_number'] = [
      '#type' => 'tel',
      '#title' => $this->t('Phone number'),
      '#placeholder' => $this->t('1 819 859-3312'),
      "#required" => FALSE
    ];

    $form['email'] = [
      '#type' => 'email',
      '#title' => $this->t('Email'),
      '#placeholder' => $this->t('john@email.com'),
      "#required" => FALSE
    ];

    $form['message'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Message'),
      "#required" => FALSE
    ];

    $form['actions']['#type'] = 'actions';
    $form['actions']['submit'] = [
      '#type' => 'submit',
      '#value' => $this->t('Submit'),
      '#button_type' => 'primary',
    ];
    // Google require this message when the Badge is hidden
    $form['actions']['protected_by'] = [
      '#markup' => '<p>This site is protected by reCAPTCHA and the Google <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms of Service</a> apply.</p>',
    ];

    return $form;
  }


  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {

    // Validate phone number
    if (!empty($form_state->getValue('phone_number')) && strlen($form_state->getValue('phone_number')) < 3) {
      $form_state->setErrorByName('phone_number', $this->t('The phone number is too short. Please enter a full phone number.'));
    }

    // Validate email adress
    if (\Drupal::service('email.validator')->isValid($form_state->getValue('email')) == FALSE) {
      $form_state->setErrorByName('email', $this->t('The email is invalid.'));
    }

  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {

    $current_language = \Drupal::languageManager()->getCurrentLanguage();
    $module = 'rptalliance_contact';
    $key = 'contact_form';
    $to = \Drupal::config('system.site')->get('mail');

    $values = [
      [
        "label" => $this->t('First name'),
        "value" => $form_state->getValue('first_name')
      ],
      [
        "label" => $this->t('Last name'),
        "value" => $form_state->getValue('last_name')
      ],
      [
        "label" => $this->t('Phone Number'),
        "value" => $form_state->getValue('phone_number')
      ],
      [
        "label" => $this->t('Email'),
        "value" => $form_state->getValue('email')
      ],

      [
        "label" => $this->t('Message'),
        "value" => $form_state->getValue('message')
      ],

    ];

    // Render the template to HTML using twig template
    $body_data = array(
      '#theme' => 'rptalliance_contact',
      '#values' => $values,
      '#cache' => [
        'disabled' => TRUE
      ],
    );

    $params = [
      'reply-to' => \Drupal::config('system.site')->get('mail'),
      'from' => \Drupal::config('system.site')->get('mail'),
      'subject' => t('Message received from the contact form on @sitename', array('@sitename' => \Drupal::config('system.site')->get('name')), array('langcode' => $current_language->getId())),
      'message' => $this->renderer->render($body_data),
    ];

    $send = TRUE;

    $result = $this->mail_manager->mail($module, $key, $to, $current_language->getId(), $params, NULL, $send);
    if ($result['result'] !== TRUE) {
      $this->messenger()->addError($this->t('There was a problem sending your message and it was not sent.'));
    } else {
      $this->messenger()->addStatus($this->t('Your message has been sent.'));
    }
  }

}
