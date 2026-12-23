// Alle teksten van Runemark. {n} e.d. worden ingevuld; "a|b" = enkelvoud|meervoud op basis van n.
export const LANGS = ["nl", "en", "fr", "de"];
export const T = {
nl: {
 svConnect: "Verbind met Strava", svHelp: "Runemark leest je activiteiten van de laatste 4 weken, en daarna alles wat nieuw is. Alleen lezen, en alleen op dit toestel bewaard.", svGet: "Nu ophalen", svBusy: "Strava ophalen…", svAt: "Strava bijgewerkt om {x}.", svOn: "Verbonden met Strava.", svOff: "Strava loskoppelen", svAgain: "Je Strava-login is verlopen. Verbind opnieuw.", svLimit: "Strava vraagt even geduld. Probeer het over een kwartier opnieuw.", svDenied: "Strava weigert de toegang. Controleer je abonnement en je toestemming.", svFail: "Strava is nu niet bereikbaar. Later probeer ik het opnieuw.", svNo: "Verbinden met Strava is niet gelukt. Vink de toegang tot je activiteiten aan.", other: "Training",
 title: "Verover je buurt.", empty: "Loop een route, laad ze in en het land is van jou.",
 tiles: "vakje|vakjes", me: "Jij", fr: "Franken", br: "Bretoenen", power: "Machtsverhouding",
 load: "Activiteit inladen", formats: "GPX of FIT, ook van Strava, Garmin of Apple. Alles blijft op je toestel.", drop: "Laat los om in te laden",
 workout: "Start een workout", manual: "Binnen getraind?", minutes: "minuten", add: "Toevoegen",
 demo: "Bekijk een voorbeeld", demoOn: "Dit is een voorbeeldrijk in Hasselt. Er wordt niets bewaard.", demoOff: "Naar mijn eigen kaart",
 stones: "steen|stenen", stonesHelp: "Elke 10 minuten binnen trainen levert een steen op. Tik op een eigen vakje om er een fort te bouwen.", auto: "Laat Claire bouwen", built: "Claire bouwde {n} fort.|Claire bouwde {n} forten.",
 log: "Logboek", noLog: "Nog geen veldslagen.", raid: "Plunderaar", sail: "Zeevaarder", smith: "Smid",
 run: "Joggen", walk: "Wandelen", ride: "Fietsen", swim: "Zwemmen", row: "Roeien", indoor: "Binnen",
 confirm: "Klopt dit?", confirmHelp: "De sport bepaalt wat er gebeurt.", go: "Inladen", cancel: "Annuleer", close: "Sluiten",
 nogps: "Geen GPS in dit bestand, telt als binnentraining.", dup: "Al ingeladen", bad: "Dit bestand kan ik niet lezen. Kies een GPX- of FIT-bestand.",
 effRaid: "Verovert vakjes, en alles binnen een gesloten lus.", effSail: "Verkent de kaart en verbindt je gebieden.", effSmith: "Levert stenen op voor forten.",
 land: "Jouw land", foeland: "Land van de {x}", free: "Vrij land", fog: "Onverkend", left: "Nog {n} dag|Nog {n} dagen", weak: "verzwakt", fort: "Fort, niveau {n}", buildHere: "Bouw fort", upFort: "Versterk fort", noStones: "Geen stenen. Train binnen om er te verdienen.", hint: "Loop erdoor om het te veroveren.",
 rules: "Spelregels", rulesList: ["<b>Te voet</b> verover je elk vakje waar je doorkomt. Sluit je een lus, dan is alles erbinnen ook van jou.", "<b>Op de fiets of in het water</b> verken je de kaart. Raakt één tocht twee losse gebieden van jou, dan is al dat land weer fris.", "<b>Binnen</b> verdien je stenen. Een fort geeft zijn vakje en de buren 7 dagen extra en vangt aanvallen op.", "Land verzwakt na 14 dagen en valt na 30.", "Elke maandag vallen de <b>Franken</b> en de <b>Bretoenen</b> aan: jou én elkaar. Hoe actiever jij, hoe sterker zij."],
 settings: "Instellingen", pause: "Pauzeer het spel", resume: "Hervat het spel", pauseHelp: "Ziek of op reis? Je land verzwakt niet en niemand valt aan.", paused: "Gepauzeerd",
 backup: "Bewaar een kopie", restore: "Kopie terugzetten", backupHelp: "Je rijk staat alleen in deze browser. Bewaar af en toe een kopie, ook om te verhuizen naar een ander toestel. Je Strava-koppeling zit er niet in.", restored: "Je kopie is teruggezet.", badBackup: "Dit is geen geldige kopie.", restoreAsk: "Je huidige rijk wordt vervangen door de kopie. Doorgaan?",
 reset: "Begin opnieuw", resetAsk: "Je hele rijk verdwijnt. Dit kan niet ongedaan gemaakt worden.", yes: "Ja, doe maar", full: "Opslaan mislukt: de opslag van je browser is vol of geblokkeerd.", nogl: "Deze browser kan de kaart niet tekenen. Zet hardwareversnelling (WebGL) aan of probeer een andere browser.", nomap: "De achtergrondkaart laadt nog niet. Ik probeer het opnieuw, spelen kan gewoon.",
 locate: "Toon mijn rijk",
 say: {
  bulk: "{n} activiteiten van je verwerkt.",
  start: "Welkom. Ik ben Claire, je mentor. Eén loopje en je hebt je eerste stuk land.",
  raid: "{n} vakje erbij, sterk gelopen.|{n} vakjes erbij, sterk gelopen.", loop: "Je lus leverde er {n} extra op.", foe: "Van de {x} pakte je er {n} af.", fresh: "Geen nieuw land, wel {n} vakje opgefrist.|Geen nieuw land, wel {n} vakjes opgefrist.",
  sail: "Handelsroute gelegd: {a} gebieden verbonden, {n} vakjes weer fris.", scout: "Mooi verkend. Je ziet weer wat verder.", smith: "Goed gesmeed. Je krijgt {n} steen.|Goed gesmeed. Je krijgt {n} stenen.", short: "Korter dan 5 minuten levert nog geen steen op. Wel een begin.",
  lost: "De {x} namen {n} vakje van je af.|De {x} namen {n} vakjes van je af.", quiet: "Een rustige week: niemand kwam aan je land.", held: "Je forten sloegen {n} aanval af.|Je forten sloegen {n} aanvallen af.", feud: "Franken en Bretoenen vochten onder elkaar om {n} vakje.|Franken en Bretoenen vochten onder elkaar om {n} vakjes.", faded: "{n} vakje viel vrij omdat je er te lang niet was.|{n} vakjes vielen vrij omdat je er te lang niet was."
 },
 tips: {
  start: "Begin rustig: wandelen telt evenveel als joggen. Een rondje om je eigen blok is genoeg.",
  again: "Je land is weg, je conditie niet. Pak een kort rondje en bouw weer op.",
  rest: "Zes keer of meer in een week. Knap, maar je wordt sterker van rust. Neem een dag vrij, je land loopt niet weg.",
  soon: "{n} vakje valt binnen een week. Loop er nog eens langs, op praattempo is prima.|{n} vakjes vallen binnen een week. Loop er nog eens langs, op praattempo is prima.",
  stones: "Je hebt nog {n} steen liggen. Bouw aan de grens, daar komen ze het eerst.|Je hebt nog {n} stenen liggen. Bouw aan de grens, daar komen ze het eerst.",
  edge: "{n} grensvakje ligt onbeschermd. Een workout van 20 minuten geeft twee stenen.|{n} grensvakjes liggen onbeschermd. Een workout van 20 minuten geeft twee stenen.",
  loop: "Keer niet om op dezelfde weg. Sluit een lus en alles erbinnen is van jou.",
  smith: "Sterke benen lopen makkelijker. Doe deze week ook één krachttraining.",
  sail: "Je hebt {n} losse gebieden. Eén fietstocht erlangs en ze zijn allemaal weer fris.",
  easy: "Loop je meeste kilometers rustig. Kun je nog praten, dan zit je goed.",
  pause: "Alles staat stil. Kom terug als je er klaar voor bent."
 }
},
en: {
 svConnect: "Connect with Strava", svHelp: "Runemark reads your activities from the last 4 weeks, and anything new after that. Read-only, and stored on this device only.", svGet: "Fetch now", svBusy: "Fetching from Strava…", svAt: "Strava updated at {x}.", svOn: "Connected to Strava.", svOff: "Disconnect Strava", svAgain: "Your Strava login has expired. Please reconnect.", svLimit: "Strava asks for a little patience. Try again in 15 minutes.", svDenied: "Strava denied access. Check your subscription and permissions.", svFail: "Strava can't be reached right now. I'll try again later.", svNo: "Connecting to Strava didn't work. Tick the box that allows access to your activities.", other: "Training",
 title: "Claim your streets.", empty: "Run a route, load it and the land is yours.",
 tiles: "tile|tiles", me: "You", fr: "Franks", br: "Bretons", power: "Balance of power",
 load: "Load an activity", formats: "GPX or FIT, also from Strava, Garmin or Apple. Everything stays on your device.", drop: "Drop to load",
 workout: "Start a workout", manual: "Trained indoors?", minutes: "minutes", add: "Add",
 demo: "See an example", demoOn: "This is an example realm in Hasselt. Nothing is saved.", demoOff: "Go to my own map",
 stones: "stone|stones", stonesHelp: "Every 10 minutes of indoor training earns a stone. Tap one of your tiles to build a fort there.", auto: "Let Claire build", built: "Claire built {n} fort.|Claire built {n} forts.",
 log: "Logbook", noLog: "No battles yet.", raid: "Raider", sail: "Seafarer", smith: "Smith",
 run: "Run", walk: "Walk", ride: "Ride", swim: "Swim", row: "Row", indoor: "Indoor",
 confirm: "Is this right?", confirmHelp: "The sport decides what happens.", go: "Load", cancel: "Cancel", close: "Close",
 nogps: "No GPS in this file, so it counts as indoor training.", dup: "Already loaded", bad: "I can't read this file. Choose a GPX or FIT file.",
 effRaid: "Claims tiles, plus everything inside a closed loop.", effSail: "Explores the map and connects your areas.", effSmith: "Earns stones for forts.",
 land: "Your land", foeland: "Land of the {x}", free: "Unclaimed land", fog: "Unexplored", left: "{n} day left|{n} days left", weak: "weakened", fort: "Fort, level {n}", buildHere: "Build fort", upFort: "Strengthen fort", noStones: "No stones. Train indoors to earn some.", hint: "Run through it to claim it.",
 rules: "Rules", rulesList: ["<b>On foot</b> you claim every tile you pass through. Close a loop and everything inside is yours too.", "<b>By bike or on the water</b> you explore the map. If one trip touches two separate areas of yours, all that land is fresh again.", "<b>Indoors</b> you earn stones. A fort gives its tile and the neighbours 7 extra days and absorbs attacks.", "Land weakens after 14 days and falls after 30.", "Every Monday the <b>Franks</b> and the <b>Bretons</b> attack: you and each other. The more active you are, the stronger they get."],
 settings: "Settings", pause: "Pause the game", resume: "Resume the game", pauseHelp: "Ill or travelling? Your land doesn't weaken and nobody attacks.", paused: "Paused",
 backup: "Save a copy", restore: "Restore a copy", backupHelp: "Your realm lives only in this browser. Save a copy now and then, also to move to another device. Your Strava connection is not included.", restored: "Your copy has been restored.", badBackup: "This is not a valid copy.", restoreAsk: "Your current realm will be replaced by the copy. Continue?",
 reset: "Start over", resetAsk: "Your whole realm disappears. This cannot be undone.", yes: "Yes, go ahead", full: "Saving failed: your browser storage is full or blocked.", nogl: "This browser can't draw the map. Turn on hardware acceleration (WebGL) or try another browser.", nomap: "The background map isn't loading yet. Retrying, you can still play.",
 locate: "Show my realm",
 say: {
  bulk: "{n} of your activities processed.",
  start: "Welcome. I'm Claire, your mentor. One run and you own your first piece of land.",
  raid: "{n} new tile, strong run.|{n} new tiles, strong run.", loop: "Your loop added {n} extra.", foe: "You took {n} from the {x}.", fresh: "No new land, but {n} tile refreshed.|No new land, but {n} tiles refreshed.",
  sail: "Trade route open: {a} areas connected, {n} tiles fresh again.", scout: "Nicely explored. You can see a little further.", smith: "Well forged. You get {n} stone.|Well forged. You get {n} stones.", short: "Under 5 minutes earns no stone yet. Still, it's a start.",
  lost: "The {x} took {n} tile from you.|The {x} took {n} tiles from you.", quiet: "A quiet week: nobody touched your land.", held: "Your forts repelled {n} attack.|Your forts repelled {n} attacks.", feud: "Franks and Bretons fought each other over {n} tile.|Franks and Bretons fought each other over {n} tiles.", faded: "{n} tile was lost because you stayed away too long.|{n} tiles were lost because you stayed away too long."
 },
 tips: {
  start: "Start easy: walking counts as much as running. Once around your own block is enough.",
  again: "Your land is gone, your fitness isn't. Take a short round and build it back up.",
  rest: "Six or more sessions in a week. Impressive, but rest is what makes you stronger. Take a day off, your land isn't going anywhere.",
  soon: "{n} tile falls within a week. Pass by again, chatting pace is fine.|{n} tiles fall within a week. Pass by again, chatting pace is fine.",
  stones: "You still have {n} stone. Build at the border, that's where they come first.|You still have {n} stones. Build at the border, that's where they come first.",
  edge: "{n} border tile is unprotected. A 20-minute workout earns two stones.|{n} border tiles are unprotected. A 20-minute workout earns two stones.",
  loop: "Don't turn back on the same road. Close a loop and everything inside is yours.",
  smith: "Strong legs run easier. Add one strength session this week.",
  sail: "You have {n} separate areas. One ride past them and they're all fresh again.",
  easy: "Run most of your kilometres easy. If you can still talk, you're doing it right.",
  pause: "Everything stands still. Come back when you're ready."
 }
},
fr: {
 svConnect: "Se connecter à Strava", svHelp: "Runemark lit tes activités des 4 dernières semaines, puis tout ce qui est nouveau. En lecture seule, et enregistré uniquement sur cet appareil.", svGet: "Récupérer", svBusy: "Récupération de Strava…", svAt: "Strava mis à jour à {x}.", svOn: "Connecté à Strava.", svOff: "Déconnecter Strava", svAgain: "Ta connexion Strava a expiré. Reconnecte-toi.", svLimit: "Strava demande un peu de patience. Réessaie dans un quart d'heure.", svDenied: "Strava refuse l'accès. Vérifie ton abonnement et tes autorisations.", svFail: "Strava est injoignable pour l'instant. Je réessaierai plus tard.", svNo: "La connexion à Strava a échoué. Coche l'accès à tes activités.", other: "Entraînement",
 title: "Conquiers ton quartier.", empty: "Cours un parcours, charge-le et la terre est à toi.",
 tiles: "case|cases", me: "Toi", fr: "Francs", br: "Bretons", power: "Rapport de force",
 load: "Charger une activité", formats: "GPX ou FIT, aussi depuis Strava, Garmin ou Apple. Tout reste sur ton appareil.", drop: "Dépose pour charger",
 workout: "Lancer un entraînement", manual: "Entraînement en salle ?", minutes: "minutes", add: "Ajouter",
 demo: "Voir un exemple", demoOn: "Ceci est un royaume d'exemple à Hasselt. Rien n'est enregistré.", demoOff: "Vers ma propre carte",
 stones: "pierre|pierres", stonesHelp: "Chaque tranche de 10 minutes en intérieur rapporte une pierre. Touche une de tes cases pour y bâtir un fort.", auto: "Laisser Claire bâtir", built: "Claire a bâti {n} fort.|Claire a bâti {n} forts.",
 log: "Journal", noLog: "Pas encore de batailles.", raid: "Pillard", sail: "Navigateur", smith: "Forgeron",
 run: "Course", walk: "Marche", ride: "Vélo", swim: "Natation", row: "Aviron", indoor: "Intérieur",
 confirm: "C'est correct ?", confirmHelp: "Le sport détermine l'effet.", go: "Charger", cancel: "Annuler", close: "Fermer",
 nogps: "Pas de GPS dans ce fichier : il compte comme entraînement en intérieur.", dup: "Déjà chargée", bad: "Je ne peux pas lire ce fichier. Choisis un fichier GPX ou FIT.",
 effRaid: "Conquiert des cases, et tout l'intérieur d'une boucle fermée.", effSail: "Explore la carte et relie tes territoires.", effSmith: "Rapporte des pierres pour les forts.",
 land: "Ta terre", foeland: "Terre des {x}", free: "Terre libre", fog: "Inexploré", left: "Encore {n} jour|Encore {n} jours", weak: "affaiblie", fort: "Fort, niveau {n}", buildHere: "Bâtir un fort", upFort: "Renforcer le fort", noStones: "Pas de pierres. Entraîne-toi en intérieur pour en gagner.", hint: "Traverse-la en courant pour la conquérir.",
 rules: "Règles du jeu", rulesList: ["<b>À pied</b>, tu conquiers chaque case traversée. Ferme une boucle et tout l'intérieur est à toi aussi.", "<b>À vélo ou sur l'eau</b>, tu explores la carte. Si une sortie touche deux de tes territoires séparés, toute cette terre est rafraîchie.", "<b>En intérieur</b>, tu gagnes des pierres. Un fort donne 7 jours de plus à sa case et aux voisines, et encaisse des attaques.", "La terre s'affaiblit après 14 jours et tombe après 30.", "Chaque lundi, les <b>Francs</b> et les <b>Bretons</b> attaquent : toi, et l'un l'autre. Plus tu es actif, plus ils sont forts."],
 settings: "Réglages", pause: "Mettre le jeu en pause", resume: "Reprendre le jeu", pauseHelp: "Malade ou en voyage ? Ta terre ne s'affaiblit pas et personne n'attaque.", paused: "En pause",
 backup: "Enregistrer une copie", restore: "Restaurer une copie", backupHelp: "Ton royaume n'existe que dans ce navigateur. Enregistre une copie de temps en temps, aussi pour changer d'appareil. Ta connexion Strava n'est pas incluse.", restored: "Ta copie est restaurée.", badBackup: "Ce n'est pas une copie valide.", restoreAsk: "Ton royaume actuel sera remplacé par la copie. Continuer ?",
 reset: "Recommencer", resetAsk: "Tout ton royaume disparaît. C'est irréversible.", yes: "Oui, vas-y", full: "Échec de l'enregistrement : le stockage du navigateur est plein ou bloqué.", nogl: "Ce navigateur ne peut pas dessiner la carte. Active l'accélération matérielle (WebGL) ou essaie un autre navigateur.", nomap: "Le fond de carte ne se charge pas encore. Nouvel essai en cours, tu peux quand même jouer.",
 locate: "Voir mon royaume",
 say: {
  bulk: "{n} de tes activités traitées.",
  start: "Bienvenue. Je suis Claire, ta mentore. Une sortie et tu possèdes ta première terre.",
  raid: "{n} nouvelle case, belle course.|{n} nouvelles cases, belle course.", loop: "Ta boucle en ajoute {n}.", foe: "Tu en as pris {n} aux {x}.", fresh: "Pas de nouvelle terre, mais {n} case rafraîchie.|Pas de nouvelle terre, mais {n} cases rafraîchies.",
  sail: "Route commerciale ouverte : {a} territoires reliés, {n} cases rafraîchies.", scout: "Belle exploration. Tu vois un peu plus loin.", smith: "Bien forgé. Tu gagnes {n} pierre.|Bien forgé. Tu gagnes {n} pierres.", short: "Moins de 5 minutes ne rapporte pas encore de pierre. C'est un début.",
  lost: "Les {x} t'ont pris {n} case.|Les {x} t'ont pris {n} cases.", quiet: "Semaine calme : personne n'a touché à ta terre.", held: "Tes forts ont repoussé {n} attaque.|Tes forts ont repoussé {n} attaques.", feud: "Francs et Bretons se sont disputé {n} case.|Francs et Bretons se sont disputé {n} cases.", faded: "{n} case perdue, tu es resté absent trop longtemps.|{n} cases perdues, tu es resté absent trop longtemps."
 },
 tips: {
  start: "Commence doucement : marcher compte autant que courir. Un tour de ton pâté de maisons suffit.",
  again: "Ta terre est partie, pas ta forme. Fais un petit tour et reconstruis.",
  rest: "Six séances ou plus en une semaine. Bravo, mais c'est le repos qui te rend plus fort. Prends un jour, ta terre ne s'envole pas.",
  soon: "{n} case tombe dans la semaine. Repasse par là, à allure de conversation.|{n} cases tombent dans la semaine. Repasse par là, à allure de conversation.",
  stones: "Il te reste {n} pierre. Bâtis à la frontière, c'est là qu'ils arrivent d'abord.|Il te reste {n} pierres. Bâtis à la frontière, c'est là qu'ils arrivent d'abord.",
  edge: "{n} case frontière est sans protection. 20 minutes d'entraînement donnent deux pierres.|{n} cases frontières sont sans protection. 20 minutes d'entraînement donnent deux pierres.",
  loop: "Ne reviens pas par la même route. Ferme une boucle et tout l'intérieur est à toi.",
  smith: "Des jambes fortes courent mieux. Ajoute une séance de renforcement cette semaine.",
  sail: "Tu as {n} territoires séparés. Une sortie à vélo le long et tout est rafraîchi.",
  easy: "Cours la plupart de tes kilomètres doucement. Si tu peux encore parler, c'est le bon rythme.",
  pause: "Tout est figé. Reviens quand tu es prêt."
 }
},
de: {
 svConnect: "Mit Strava verbinden", svHelp: "Runemark liest deine Aktivitäten der letzten 4 Wochen und danach alles Neue. Nur lesend und nur auf diesem Gerät gespeichert.", svGet: "Jetzt abrufen", svBusy: "Strava wird abgerufen…", svAt: "Strava aktualisiert um {x}.", svOn: "Mit Strava verbunden.", svOff: "Strava trennen", svAgain: "Deine Strava-Anmeldung ist abgelaufen. Bitte neu verbinden.", svLimit: "Strava bittet um etwas Geduld. Versuch es in 15 Minuten noch mal.", svDenied: "Strava verweigert den Zugriff. Prüfe dein Abo und deine Freigabe.", svFail: "Strava ist gerade nicht erreichbar. Ich versuche es später noch mal.", svNo: "Die Verbindung mit Strava hat nicht geklappt. Setze das Häkchen für den Zugriff auf deine Aktivitäten.", other: "Training",
 title: "Erobere dein Viertel.", empty: "Lauf eine Strecke, lade sie und das Land gehört dir.",
 tiles: "Feld|Felder", me: "Du", fr: "Franken", br: "Bretonen", power: "Kräfteverhältnis",
 load: "Aktivität laden", formats: "GPX oder FIT, auch von Strava, Garmin oder Apple. Alles bleibt auf deinem Gerät.", drop: "Loslassen zum Laden",
 workout: "Workout starten", manual: "Drinnen trainiert?", minutes: "Minuten", add: "Hinzufügen",
 demo: "Beispiel ansehen", demoOn: "Das ist ein Beispielreich in Hasselt. Nichts wird gespeichert.", demoOff: "Zu meiner eigenen Karte",
 stones: "Stein|Steine", stonesHelp: "Je 10 Minuten Training drinnen bringen einen Stein. Tippe auf ein eigenes Feld, um dort eine Festung zu bauen.", auto: "Claire bauen lassen", built: "Claire hat {n} Festung gebaut.|Claire hat {n} Festungen gebaut.",
 log: "Logbuch", noLog: "Noch keine Schlachten.", raid: "Plünderer", sail: "Seefahrer", smith: "Schmied",
 run: "Laufen", walk: "Gehen", ride: "Radfahren", swim: "Schwimmen", row: "Rudern", indoor: "Drinnen",
 confirm: "Stimmt das?", confirmHelp: "Die Sportart bestimmt, was passiert.", go: "Laden", cancel: "Abbrechen", close: "Schließen",
 nogps: "Kein GPS in dieser Datei, zählt als Training drinnen.", dup: "Schon geladen", bad: "Diese Datei kann ich nicht lesen. Wähle eine GPX- oder FIT-Datei.",
 effRaid: "Erobert Felder und alles innerhalb einer geschlossenen Runde.", effSail: "Erkundet die Karte und verbindet deine Gebiete.", effSmith: "Bringt Steine für Festungen.",
 land: "Dein Land", foeland: "Land der {x}", free: "Freies Land", fog: "Unerkundet", left: "Noch {n} Tag|Noch {n} Tage", weak: "geschwächt", fort: "Festung, Stufe {n}", buildHere: "Festung bauen", upFort: "Festung verstärken", noStones: "Keine Steine. Trainiere drinnen, um welche zu verdienen.", hint: "Lauf hindurch, um es zu erobern.",
 rules: "Spielregeln", rulesList: ["<b>Zu Fuß</b> eroberst du jedes Feld, durch das du kommst. Schließt du eine Runde, gehört dir auch alles darin.", "<b>Mit dem Rad oder auf dem Wasser</b> erkundest du die Karte. Berührt eine Tour zwei getrennte Gebiete von dir, ist all dieses Land wieder frisch.", "<b>Drinnen</b> verdienst du Steine. Eine Festung gibt ihrem Feld und den Nachbarn 7 Tage extra und fängt Angriffe ab.", "Land wird nach 14 Tagen schwächer und fällt nach 30.", "Jeden Montag greifen die <b>Franken</b> und die <b>Bretonen</b> an: dich und einander. Je aktiver du bist, desto stärker sind sie."],
 settings: "Einstellungen", pause: "Spiel pausieren", resume: "Spiel fortsetzen", pauseHelp: "Krank oder auf Reisen? Dein Land wird nicht schwächer und niemand greift an.", paused: "Pausiert",
 backup: "Kopie speichern", restore: "Kopie wiederherstellen", backupHelp: "Dein Reich liegt nur in diesem Browser. Speichere ab und zu eine Kopie, auch für den Umzug auf ein anderes Gerät. Deine Strava-Verbindung ist nicht enthalten.", restored: "Deine Kopie ist wiederhergestellt.", badBackup: "Das ist keine gültige Kopie.", restoreAsk: "Dein jetziges Reich wird durch die Kopie ersetzt. Fortfahren?",
 reset: "Neu beginnen", resetAsk: "Dein ganzes Reich verschwindet. Das lässt sich nicht rückgängig machen.", yes: "Ja, mach das", full: "Speichern fehlgeschlagen: Der Browserspeicher ist voll oder blockiert.", nogl: "Dieser Browser kann die Karte nicht zeichnen. Aktiviere die Hardwarebeschleunigung (WebGL) oder nimm einen anderen Browser.", nomap: "Die Hintergrundkarte lädt noch nicht. Neuer Versuch läuft, spielen geht trotzdem.",
 locate: "Mein Reich zeigen",
 say: {
  bulk: "{n} deiner Aktivitäten verarbeitet.",
  start: "Willkommen. Ich bin Claire, deine Mentorin. Ein Lauf und dir gehört dein erstes Stück Land.",
  raid: "{n} neues Feld, stark gelaufen.|{n} neue Felder, stark gelaufen.", loop: "Deine Runde brachte {n} extra.", foe: "Den {x} hast du {n} abgenommen.", fresh: "Kein neues Land, aber {n} Feld aufgefrischt.|Kein neues Land, aber {n} Felder aufgefrischt.",
  sail: "Handelsroute offen: {a} Gebiete verbunden, {n} Felder wieder frisch.", scout: "Schön erkundet. Du siehst wieder etwas weiter.", smith: "Gut geschmiedet. Du bekommst {n} Stein.|Gut geschmiedet. Du bekommst {n} Steine.", short: "Unter 5 Minuten gibt es noch keinen Stein. Aber es ist ein Anfang.",
  lost: "Die {x} haben dir {n} Feld genommen.|Die {x} haben dir {n} Felder genommen.", quiet: "Eine ruhige Woche: Niemand hat dein Land angerührt.", held: "Deine Festungen haben {n} Angriff abgewehrt.|Deine Festungen haben {n} Angriffe abgewehrt.", feud: "Franken und Bretonen kämpften untereinander um {n} Feld.|Franken und Bretonen kämpften untereinander um {n} Felder.", faded: "{n} Feld ging verloren, weil du zu lange weg warst.|{n} Felder gingen verloren, weil du zu lange weg warst."
 },
 tips: {
  start: "Fang locker an: Gehen zählt so viel wie Laufen. Einmal um den eigenen Block reicht.",
  again: "Dein Land ist weg, deine Kondition nicht. Dreh eine kurze Runde und bau es wieder auf.",
  rest: "Sechs oder mehr Einheiten in einer Woche. Stark, aber Ruhe macht dich stärker. Nimm einen Tag frei, dein Land läuft nicht weg.",
  soon: "{n} Feld fällt innerhalb einer Woche. Lauf noch mal vorbei, Plaudertempo reicht.|{n} Felder fallen innerhalb einer Woche. Lauf noch mal vorbei, Plaudertempo reicht.",
  stones: "Du hast noch {n} Stein. Bau an der Grenze, dort kommen sie zuerst.|Du hast noch {n} Steine. Bau an der Grenze, dort kommen sie zuerst.",
  edge: "{n} Grenzfeld ist ungeschützt. Ein Workout von 20 Minuten bringt zwei Steine.|{n} Grenzfelder sind ungeschützt. Ein Workout von 20 Minuten bringt zwei Steine.",
  loop: "Kehr nicht auf derselben Straße um. Schließ eine Runde und alles darin gehört dir.",
  smith: "Starke Beine laufen leichter. Mach diese Woche auch ein Krafttraining.",
  sail: "Du hast {n} getrennte Gebiete. Eine Radtour daran vorbei und alle sind wieder frisch.",
  easy: "Lauf die meisten Kilometer locker. Kannst du noch reden, passt das Tempo.",
  pause: "Alles steht still. Komm zurück, wenn du bereit bist."
 }
}
};
export function fill(s, v = {}) {
  if (s.includes("|")) { const [a, b] = s.split("|"); s = v.n === 1 ? a : b; }
  return s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
}
