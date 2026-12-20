// Données de jeu, notice 75045 p. 14–15. Montants en euros.
// Les parts de certaines productions ne totalisent volontairement pas 100 %.
const productions = {
  'Aluminium': [["Australie",5,500000],["Inde",5,500000],["Canada",10,1000000],["États-Unis",10,1000000],["Russie",15,1000000],["Chine",45,3500000]],
  'Blé': [["Australie",5,500000],["Russie",10,1000000],["États-Unis",15,1500000],["Inde",15,1500000],["France",25,2000000],["Chine",30,3000000]],
  'Bois': [["Afrique de l’Ouest : Nigeria",5,500000],["Afrique Centrale : République démocratique du Congo",10,1000000],["Afrique de l’Est : Éthiopie",10,1000000],["Brésil",20,1500000],["Chine",20,1500000],["Inde",35,3000000]],
  'Cacao': [["Afrique Centrale : Cameroun",5,500000],["Brésil",5,500000],["Afrique de l’Ouest : Nigeria",10,1000000],["Indonésie",15,1500000],["Afrique de l’Ouest : Ghana",30,3000000],["Afrique de l’Ouest : Côte d’Ivoire",35,3500000]],
  'Café': [["Afrique de l’Est : Éthiopie",10,1000000],["Inde",10,1000000],["Amérique Centrale : Colombie",15,1500000],["Indonésie",15,1500000],["Asie du sud : Vietnam",20,2000000],["Brésil",30,3000000]],
  'Charbon': [["Russie",5,500000],["Australie",10,1000000],["Indonésie",10,1000000],["Inde",10,1000000],["États-Unis",20,2000000],["Chine",45,3500000]],
  'Cobalt': [["Océanie : Nouvelle-Calédonie",5,500000],["Russie",5,500000],["Afrique Australe : Zambie",10,1000000],["Australie",20,2000000],["Cuba",25,2500000],["Afrique Centrale : République démocratique du Congo",35,5000000]],
  'Coton': [["Australie",5,500000],["Péninsule Indienne : Pakistan",15,1500000],["Brésil",15,1500000],["États-Unis",20,2000000],["Inde",20,2000000],["Chine",25,2500000]],
  'Cuivre': [["Australie",5,500000],["Russie",5,500000],["États-Unis",10,1000000],["Pays Andins : Pérou",20,2000000],["Chine",20,2000000],["Pays Andins : Chili",40,3500000]],
  'Éolien': [["Royaume-Uni",5,500000],["Europe Méditerranéenne : Espagne",10,500000],["Inde",10,500000],["Allemagne",20,1500000],["États-Unis",25,2500000],["Chine",30,2500000]],
  'Fer': [["Europe de l’Est : Ukraine",5,500000],["Inde",10,1000000],["Russie",10,1000000],["Brésil",20,2000000],["Australie",25,2500000],["Chine",30,3000000]],
  'Gaz': [["Chine",5,500000],["Canada",10,1500000],["Moyen-Orient : Iran",15,1500000],["Moyen-Orient : Qatar",15,1500000],["Russie",25,2000000],["États-Unis",30,2500000]],
  'Hydraulique': [["Amérique Centrale : Venezuela",10,500000],["Pays Andins : Pérou",10,1000000],["Brésil",10,1000000],["Canada",10,1000000],["Amérique Centrale : Colombie",20,2000000],["Norvège",40,4000000]],
  'Laine': [["Moyen-Orient : Iran",10,1000000],["Océanie : Nouvelle-Zélande",10,1000000],["Argentine",10,1000000],["Royaume-Uni",10,1000000],["Australie",30,3500000],["Chine",30,3500000]],
  'Maïs': [["Argentine",5,500000],["Inde",5,500000],["France",15,1500000],["Brésil",20,2000000],["Chine",25,2500000],["États-Unis",30,3000000]],
  'Or': [["Pays Andins : Pérou",5,500000],["Afrique Australe : Afrique du Sud",5,500000],["Russie",15,1000000],["Australie",20,2000000],["États-Unis",20,2000000],["Chine",30,4500000]],
  'Pétrole': [["Moyen-Orient : Iran",5,500000],["Canada",10,1000000],["Chine",15,1500000],["États-Unis",20,2500000],["Moyen-Orient : Arabie Saoudite",25,3000000],["Russie",25,3000000]],
  'Plomb': [["Russie",5,500000],["Pays Andins : Pérou",10,500000],["États-Unis",10,1000000],["Mexique",10,1000000],["Australie",25,1500000],["Chine",40,3500000]],
  'Riz': [["Asie du Sud : Vietnam",10,1000000],["Asie du Sud : Bangladesh",10,1000000],["Asie du Sud : Thaïlande",10,1000000],["Indonésie",10,1000000],["Chine",30,3500000],["Inde",30,3500000]],
  'Solaire': [["Europe Méditerranéenne : Espagne",5,500000],["États-Unis",10,1000000],["Japon",15,1000000],["Europe Méditerranéenne : Italie",20,2000000],["Chine",20,2000000],["Allemagne",25,2000000]],
  'Sucre': [["Péninsule Indienne : Pakistan",5,500000],["Mexique",10,2000000],["Asie du Sud : Thaïlande",15,2000000],["États-Unis",15,2000000],["Brésil",25,2500000],["Inde",25,2500000]],
  'Thé': [["Asie du Sud : Vietnam",5,500000],["Moyen-Orient : Turquie",5,500000],["Péninsule Indienne : Sri Lanka",10,1000000],["Afrique de l’Est : Kenya",15,1500000],["Inde",30,3000000],["Chine",35,3000000]],
  'Tourisme': [["Europe Méditerranéenne : Italie",10,1000000],["Moyen-Orient : Turquie",10,1000000],["Chine",15,1000000],["Europe Méditerranéenne : Espagne",20,2000000],["États-Unis",20,2000000],["France",25,2000000]],
  'Uranium': [["Russie",5,500000],["Afrique Australe : Namibie",10,1000000],["Afrique Centrale : Niger",10,1000000],["Australie",15,1000000],["Canada",20,2000000],["Péninsule Indienne : Kazakhstan",40,3000000]]
}
