/** Points de départ pour lancer les histoires. */
export const THEMES: readonly string[] = `
Le jour où le facteur a disparu
La recette secrète de mamie
Un dragon s’installe dans l’immeuble
Le dernier jour d’école de Monsieur Patate
Le chat qui voulait devenir président
Perdus dans un supermarché géant
La fusée qui ne voulait pas décoller
Un trésor au fond du jardin
Le mariage le plus bizarre du monde
Une journée dans la peau d’un pigeon
Le fantôme du château a le hoquet
L’invasion des chaussettes
Le concours de cuisine qui a mal tourné
Un robot découvre l’amour
Le pirate qui avait peur de l’eau
Les vacances en camping sous la pluie
La boulangerie enchantée
Le voyage dans le temps raté
Un loup très poli
Le match de foot des animaux
Le grand-père qui était un espion
La planète où tout est en fromage
Le bus qui ne s’arrêtait jamais
La princesse qui détestait les châteaux
Le jour où Internet a disparu
L’ascenseur qui menait ailleurs
Le zoo s’est échappé
Une sorcière au chômage
Le détective qui avait perdu son nez
La forêt qui parlait trop
Le premier rendez-vous d’un vampire
Le magicien qui a fait disparaître sa ville
Un pingouin à Paris
La machine à souhaits défectueuse
Le cours de danse des chevaliers
L’été où il a neigé
Le secret du placard de la cuisine
La révolte des légumes
Le roi qui voulait être boulanger
Le dernier dinosaure se cache en ville
`.split('\n').map((s) => s.trim()).filter(Boolean);
