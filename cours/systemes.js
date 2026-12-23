/* Leçons du parcours Systèmes & bas niveau. */
(function () {
  const R = String.raw;

  RD.lessons('archi', [
    { t: 'Comment fonctionne un ordinateur', md: R`
### Tout est binaire
Un **bit** vaut 0 ou 1 ; un **octet** = 8 bits = 256 valeurs. Les nombres, les lettres (Unicode, UTF-8), les images, les instructions du processeur : tout est codé en binaire.

| Décimal | Binaire | Hexadécimal |
|---|---|---|
| 5 | 101 | 5 |
| 13 | 1101 | D |
| 255 | 11111111 | FF |

### Entiers et flottants
- entiers non signés sur n bits : 0 à 2ⁿ - 1 ;
- entiers signés en **complément à deux** : -2ⁿ⁻¹ à 2ⁿ⁻¹ - 1 (sur 32 bits : ±2,1 milliards) ;
- un calcul qui dépasse **déborde** silencieusement en C, C++, Java, Go ;
- les flottants (IEEE 754) sont des **approximations** : ´0.1 + 0.2 != 0.3´.

### Le processeur
Il répète : **lire** une instruction, la **décoder**, l'**exécuter**. Les instructions sont simples : charger, ranger, additionner, comparer, sauter. Une boucle ´for´ devient un compteur, une comparaison et un **saut conditionnel**.

### La hiérarchie mémoire
| Niveau | Taille | Temps d'accès |
|---|---|---|
| registres | quelques centaines d'octets | < 1 ns |
| cache L1 / L2 / L3 | Ko à dizaines de Mo | 1 à 40 ns |
| RAM | Go | ~100 ns |
| SSD | To | ~100 µs |

>? Parcourir un tableau dans l'ordre est rapide grâce au cache (**localité**) ; sauter partout en mémoire (listes chaînées, gros dictionnaires) est beaucoup plus lent, à complexité égale.

### Architectures
x86-64 (PC, serveurs), ARM (téléphones, Mac récents, Raspberry Pi, de plus en plus de serveurs), RISC-V (ouvert, en essor). Un binaire compilé pour l'une ne tourne pas sur l'autre.
` },
  ]);

  RD.lessons('os', [
    { t: 'Le rôle du système d\'exploitation', md: R`
### Ce que fait le noyau
- **processus** : créer, ordonnancer, isoler, terminer ;
- **mémoire** : mémoire virtuelle, pagination, protection ;
- **fichiers** : systèmes de fichiers, droits ;
- **périphériques** : pilotes ;
- **réseau** : pile TCP/IP.

Les programmes tournent en **mode utilisateur** et demandent ces services au noyau par des **appels système** (´open´, ´read´, ´write´, ´fork´, ´mmap´…).

### Processus et threads
| | Processus | Thread |
|---|---|---|
| mémoire | isolée | partagée avec les autres threads du processus |
| création | plus coûteuse | légère |
| risque | — | courses de données si accès concurrent non protégé |

### L'ordonnancement
Le noyau partage le processeur : FIFO, plus court d'abord, **tourniquet** avec quantum (temps partagé), priorités. Un bon ordonnanceur équilibre réactivité (interface) et débit (calculs).

### La mémoire virtuelle
Chaque processus voit son propre espace d'adresses. Le matériel (MMU) traduit page virtuelle → cadre physique via la **table des pages**. Page absente : **défaut de page**, le noyau la charge (ou tue le processus si l'accès est illégal : *segmentation fault*). Quand la RAM manque, des pages partent sur le disque (swap), et les algorithmes de remplacement (FIFO, LRU) choisissent lesquelles.

### Concurrence : les pièges
- **course critique** : deux threads modifient la même donnée, une mise à jour est perdue → verrous, opérations atomiques ;
- **interblocage** : A attend B qui attend A → toujours prendre les verrous dans le même ordre.

### Du noyau au conteneur
Les conteneurs Docker sont des processus Linux isolés par les **namespaces** et limités par les **cgroups**. Android utilise un noyau Linux ; on peut compiler AOSP et créer sa propre ROM. Pour écrire un OS jouet : un chargeur de démarrage, un noyau en C ou Rust, QEMU pour tester.
` },
  ]);

  RD.lessons('memoire-c', [
    { t: 'Pile, tas, pointeurs', md: R`
### De la source à l'exécutable
´´´
main.c → préprocesseur → compilateur → assembleur → main.o → éditeur de liens (+ bibliothèques) → exécutable
´´´
Java, C# : bytecode + machine virtuelle avec compilation à la volée (JIT). Python : bytecode interprété. JavaScript : JIT dans le moteur du navigateur.

### Où vivent les données
| Zone | Contenu | Durée de vie |
|---|---|---|
| **pile** (stack) | variables locales, paramètres, adresses de retour | jusqu'au retour de la fonction |
| **tas** (heap) | allocations dynamiques (´malloc´, ´new´, objets Java/Python) | jusqu'à ´free´ ou au ramasse-miettes |
| **données statiques** | variables globales et ´static´ | tout le programme |

### Les pointeurs
´´´c
int x = 10;
int *p = &x;   // p contient l'adresse de x
*p = 25;       // on écrit à cette adresse : x vaut 25
´´´
- ´&´ : adresse de ; ´*´ : valeur à l'adresse ;
- ´p + 1´ avance d'**un élément**, pas d'un octet ;
- un tableau passé à une fonction devient un pointeur : on transmet aussi la taille.

### Les erreurs mémoire (C, C++)
| Erreur | Conséquence |
|---|---|
| oublier ´free´ | fuite de mémoire |
| utiliser après ´free´ | comportement indéfini, faille |
| libérer deux fois | plantage, faille |
| déborder d'un tableau | écrasement de mémoire, faille de sécurité majeure |
| pointeur non initialisé | n'importe quoi |

Outils : ´-Wall -Wextra´, ´-fsanitize=address´, Valgrind.

### Les solutions modernes
- **C++** : RAII, ´std::vector´, ´std::string´, ´unique_ptr´ — presque jamais de ´new´/´delete´ à la main ;
- **Rust** : propriété et emprunts vérifiés à la compilation ;
- **Java, C#, Go, Python, JS** : ramasse-miettes.

>+ Comprendre la pile, le tas et les pointeurs explique les performances, les plantages et beaucoup de failles de sécurité, quel que soit le langage utilisé ensuite.
` },
  ]);

  RD.lessons('embarque', [
    { t: 'Programmer le matériel', md: R`
### Microcontrôleur ou ordinateur ?
| | Microcontrôleur (Arduino, ESP32, STM32) | Ordinateur monocarte (Raspberry Pi) |
|---|---|---|
| système | aucun, ou un RTOS | Linux |
| mémoire | Ko | Go |
| consommation | très faible (pile pendant des années) | quelques watts |
| langage | C, C++, Rust, MicroPython | tout |

### Le programme type
´´´cpp
void setup() {            // une fois au démarrage
  pinMode(13, OUTPUT);
  Serial.begin(115200);
}
void loop() {             // en boucle, pour toujours
  int mesure = analogRead(A0);       // 0 à 1023
  Serial.println(mesure);
  digitalWrite(13, mesure > 512 ? HIGH : LOW);
  delay(100);
}
´´´

### Entrées et sorties
| Notion | Rôle |
|---|---|
| GPIO | lire un bouton, allumer une LED |
| ADC | lire une tension (capteur analogique) |
| PWM | faire varier une puissance (LED, moteur) |
| UART, I2C, SPI | dialoguer avec capteurs, écrans, mémoires |
| interruptions | réagir immédiatement à un événement |
| minuteries | mesurer le temps, cadencer |

### Temps réel et fiabilité
Un RTOS (FreeRTOS, Zephyr) garantit des délais maximaux. Le code embarqué évite l'allocation dynamique, surveille les débordements, utilise un chien de garde (*watchdog*) qui redémarre la carte si le programme se bloque.

### Objets connectés
Capteur → MQTT sur TLS → courtier → API → base de séries temporelles → tableau de bord ou application mobile. Sécurité : identifiants uniques par appareil, mises à jour signées (OTA), pas de service ouvert inutile.
` },
  ]);
})();
