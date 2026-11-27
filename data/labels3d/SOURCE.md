# Explore 3D label data

Built from these free sources (rebuild script: run the awk steps described in CHANGELOG.md, 2026-11-26):

| File | Source | License |
|---|---|---|
| states.json (states, provinces, regions: name, label point, Natural Earth min_label) | Natural Earth 1:10m Admin 1 – States, Provinces (naturalearthdata.com) | Public domain |
| cities.json (pop. 50,000+ and all national capitals), towns/*.json (pop. 1,000–50,000, 5-degree tiles) | GeoNames cities1000 (geonames.org) | CC BY 4.0, attribution: GeoNames |
| counties/*.json, US counties | US Census Bureau 2023 Gazetteer, counties (internal points, land area) | Public domain (US government work) |
| counties/*.json, other countries' districts (GeoNames admin-2) | GeoNames admin2Codes names; label point = mean position of that district's towns in cities1000 | CC BY 4.0, attribution: GeoNames |

All allow commercial use. GeoNames requires attribution (shown in the Explore 3D credits line).
Districts with no town of 1,000+ people have no label.
