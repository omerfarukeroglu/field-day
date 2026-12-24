# Field Day

An online shop for picnic and outdoor goods: blankets, thermoses, backgammon and more.
Final project for MIS326 Web Programming, Department of Management Information Systems,
İzmir Bakırçay University. Instructor: Dr. Fares Dael.

Live site: https://omerfarukeroglu.github.io/field-day/

## What it does

- Product list with search, filters and sorting, and a page for each product with colours and sizes
- Shopping cart and orders, kept in the browser with localStorage
- Login with email and password, or with Google (Firebase Authentication)
- Weather-based suggestions (Open-Meteo) and prices in TRY, USD or EUR (Frankfurter)
- Saved products, star ratings, a contact form, light and dark mode, English and Turkish

Plain HTML, CSS and JavaScript. No framework and no build step.

## Run it on your computer

Start a local server in the project folder, then open http://localhost:5500.

```
python3 -m http.server 5500
```

Run the checks with `node tests/test.js`.

## Folders

```
*.html       one file per page
css/         the only stylesheet
js/          code that every page uses (products, translation, currency, header, search)
js/pages/    code for one page only
images/      product photos, banner and icon
tests/       automated checks
```

This is a school project: there are no real payments or deliveries.

## Team

Ömer Faruk Eroğlu, Umut Berkay Sarıgöl, Ahmet Kızgın
