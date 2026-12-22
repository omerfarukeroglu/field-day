# Field Day

An online shop for picnic and outdoor goods: blankets, thermoses, backgammon and more.
Final project for MIS326 Web Programming at İzmir Bakırçay University.

## What it does

- Product list with search, filters and sorting, and a page for each product
- Shopping cart and orders, kept in the browser with localStorage
- Login with email and password, or with Google (Firebase Authentication)
- Weather-based suggestions (Open-Meteo) and prices in TRY, USD or EUR (Frankfurter)
- Favourites, ratings, a contact form, light and dark mode, English and Turkish

Plain HTML, CSS and JavaScript. No framework and no build step.

## Run it

```bash
python3 -m http.server 5500
```

Then open http://localhost:5500. Run the tests with `node tests/test.js`.

This is a school project: there are no real payments or deliveries.

## Team

Ömer Faruk Eroğlu, Umut Berkay Sarıgöl, Ahmet Kızgın
