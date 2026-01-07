# Lima Charlie - Drupal 9 project kickstart

## Patches

### Token - Node translated title

The `0000000-token-node-title-translated-jmcouillard` retreive the translated node title in Tokens module instead of its original title.

### Asymetrics translations for paragraphs

The `2461695-276-and-2904705-70-asymmetric_translations_paragraphs-jmcouillard` allows us to use different values for each language in Paragraphs. This is a debated behavior in the Drupal community.

### Field groups translation labels

The `3111107-24-field_group_fix-translations_label_description_2021-08-10` allows us to translate groups label using Interface translation (instead of Configuration translation).

## How-to-use

### 1. Install dependencies

#### Composer

Install Composer on your computer using the official documentation :

https://getcomposer.org/download/

Make sure to link Composer with a PHP version which is compatible with Drupal 9 (currently PHP 7.3 or 7.4)

### 2. Download and extract the project

#### Start a brand new project

From Github, download a zip archive of the current repository and extract it to a folder of your choice. You can also use the following link :

https://github.com/LimaCharlieInc/limacharlie-drupal-kickstart/archive/master.zip

#### Contribute to an existing project

If you are trying to contribute to an existing website project, grab its code from git like you would usually do and continue with the following  step.

### 3. Install project depedencies using Composer

Start a terminal in the folder you use at previous step. Then, run :

```
composer install
```

If your are having issue at this step, you may clear your composer cache and use verbose options to see what is going on :

```
composer clearcache
composer install -vvv
```

You may also choose to run composer without PHP memory limit if you run into a memory issue :

```
COMPOSER_MEMORY_LIMIT=-1 composer install
```

And finally, Composer is shipped with a diagnose tool which may help see what is going on :

```
composer diagnose
```

### 4. Validate your project setup

At this point, your site should be accessible using a properly configured webserver. Try to fetch its homepage to see the Drupal installation screen.

### 5. (Optional) Connect to an existing website

If you are working on an already existing project, you may want to download its database and configure `settings.php` correctly instead of going through the Drupal installation steps.

## Additional settings and use-cases

### Composer Install or Update

On the server, always use `composer install` so it respect packages version.

On your local environment, user `composer install` once, then use `composer update` to update all module correctly, and maintain a clean Composer lock file.

### Setup of Plesk

#### 1. Webroot location

In order to provide maximum security, we use `/web` has the public webroot of our sites. This keeps the vendors modules (and their security vulnerabilities) unaccessible using an URL.

Make sure to point the webroot to `/web`.

#### 2. Allow server to use our private Github repository

Using a Github account, create a Personal Access Token with an account which havec access to https://github.com/LimaCharlieInc/limacharlie-profile.

Then, in your subscription `.composer` folder, create a `auth.json` file that contain the token :

```
{
    "github-oauth": {
        "github.com": "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
    }
}

```

For example : `/var/www/vhosts/limacharlie.studio/.composer/auth.json`

More informations here : https://www.previousnext.com.au/blog/managing-composer-github-access-personal-access-tokens

#### 3. Git additional deploy actions

Our project template is fully compatible with Plesk's Git extenstion.

Since we rely on Composer to handle dependencies, make sure to enable  **additional deploy actions** and add the following actions :

```
/opt/plesk/php/7.3/bin/php /usr/lib64/plesk-9.0/composer.phar install
```

### Update Drupal core from CLI

Check for available Drupal updates :

```
composer outdated "drupal/*"
```

You can use Drush to update Drupal core. First, if not already done, install Drush using Composer :

```
composer require drush/drush
```

Then, use the following commands to run a core update :


```
composer update drupal/core "drupal/core-*" --with-all-dependencies
drush updatedb
drush cache:rebuild
```

## Background informations

The `composer.json` provided by this project is a modified version of the one created by Drupal official method :

```
composer create-project --no-install drupal/recommended-project mydrupalsite
cd mydrupalsite
composer config repositories.limacharlie-profile vcs git@github.com:LimaCharlieInc/limacharlie-profile.git
composer install
cp ./web/example.gitignore ./.gitignore
composer require limacharlie/profile:master
```

It has been modified in order to provide automated installation of :

- Our custom profile at a custom location
- Our custom .gitignore
- Our custom .htaccess

