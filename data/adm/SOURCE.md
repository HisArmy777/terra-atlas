# Country region maps

Boundaries for the UK, France, Italy, Spain, South Africa and Indonesia come from Natural Earth
(public domain, naturalearthdata.com), as packaged per country in the datamaps project
(datamaps@0.5.9, MIT license, src/js/data/*.topo.json). Each file loads only when its map is picked.
Fixes applied at load time: "Orange Free State" shown as "Free State", "North Ayshire" as "North Ayrshire".
France's overseas departments and Spain's two Canary Islands provinces are left out so the maps fit. The Indonesia file predates the 2022 Papua splits (33 provinces).
UK nations are built at load time by merging council areas by nation (England 152, Scotland 32, Wales 22, Northern Ireland 26). Capitals are listed in js/features/content.js (CAPS). More name fixes: Haut-Rhin, Meurthe-et-Moselle, Seine-et-Marne, Oristano, Crotone, Aosta, Bolzano, Papua Barat, Girona, Lleida, Ourense, A Coruña, Rhondda Cynon Taf.
