/** Sujets à dessiner : des scènes absurdes, faciles à imaginer, difficiles à dessiner. */
export const PROMPTS: readonly string[] = `
un chat qui fait du ski
une baguette amoureuse
un pingouin au bureau
une licorne chez le dentiste
un escargot pressé
un fantôme qui a froid
une pizza en vacances
un dinosaure qui fait du tricot
une vache astronaute
un robot qui pleure
une banane détective
un poisson qui fait du vélo
un nuage en colère
une grand-mère catcheuse
un hamster pilote de course
une tartine qui tombe du bon côté
un requin végétarien
un éléphant dans un ascenseur
une girafe qui a un torticolis
un pirate qui a le mal de mer
un vampire à la plage
une momie qui se déroule
un yéti en tongs
un crocodile coiffeur
un poulet super-héros
une sorcière en trottinette
un cactus qui fait des câlins
un ours qui joue du violon
une tortue sur un skateboard
un dragon enrhumé
un chien qui promène son maître
une fourmi qui soulève un piano
une sirène dans une baignoire
un bonhomme de neige en été
un hibou qui ne dort pas
un roi sans couronne
une poule qui couve un ballon
un serpent qui fait un nœud
une carotte en prison
un zombie au régime
un lapin magicien raté
un mouton qui compte des humains
une tomate timide
un kangourou boxeur
un panda qui fait du yoga
un ninja maladroit
un gâteau qui s’enfuit
un aspirateur affamé
une chaussette orpheline
un sandwich géant
un extraterrestre perdu en ville
une plante carnivore au restaurant
un clown triste
un chevalier qui a peur du noir
une moustache qui s’envole
un frigo qui ronfle
une montagne qui éternue
un ver de terre amoureux
une abeille au chômage
un perroquet qui ment
un cochon qui fait de la plongée
une souris qui fait peur à un éléphant
un parapluie retourné
une bougie qui souffle sur un gâteau
un poisson rouge qui s’ennuie
un sumo en tutu
une chaise qui danse
un arbre qui perd ses cheveux
un taxi pour escargots
une limace de course
un professeur endormi
un cowboy sur une autruche
un hérisson qui fait un câlin
un loup déguisé en mouton
une glace qui fond de honte
un pharaon en trottinette
un bébé qui conduit
un crabe qui marche droit
un pigeon voleur de frites
une baleine dans une piscine
un champignon parapluie
un gorille au salon de thé
un astronaute qui fait la vaisselle
une lune qui a faim
un concert de grenouilles
un mammouth en pull
un œuf qui fait du parachute
une pomme qui a un ver ami
un hippopotame ballerine
une fusée en retard
un chat qui aboie
un sapin de Noël en juillet
un camion de glaces poursuivi
un détective qui a perdu sa loupe
une poubelle qui fait la fête
une poire qui fait du surf
une vache qui fait du trampoline
un chameau dans la neige
un fauteuil volant
un dentiste requin
un marathon de tortues
une citrouille qui fait la tête
un pirate en fauteuil roulant de course
un brocoli géant qui attaque
une raclette sur la lune
un fromage qui pue de fierté
une valise qui part seule en vacances
un réveil qui a sommeil
un balai qui fait grève
un singe qui prend un selfie
un lama qui crache des confettis
un dauphin serveur
un igloo avec la clim
un phare qui a peur du noir
un pingouin en surf
un tracteur de course
une cravate qui étrangle son propriétaire
un poussin bodybuilder
un piano qui mord
un guerrier armé d’une baguette
une baignoire qui navigue
un dragon qui fait griller des chamallows
un éléphant qui se cache derrière un arbre
une fée électricienne
un moustique géant
une souris dans un fromage géant
un spaghetti qui fait de l’escalade
un renard qui vend des assurances
un ours polaire en sueur
un château de sable qui s’effondre
un bus scolaire volant
un homard qui joue aux échecs
un bonhomme en pain d’épice qui court
un caméléon qui rate son camouflage
une étoile filante en panne
un épouvantail qui a peur des oiseaux
`.split('\n').map((s) => s.trim()).filter(Boolean);
