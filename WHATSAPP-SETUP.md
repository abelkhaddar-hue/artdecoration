# Envoi automatique du devis sur WhatsApp : mise en route

Dès qu'un client envoie une demande depuis le site, BeART calcule le devis avec la grille de tarifs, crée le PDF et l'envoie au client sur WhatsApp. L'envoi ne démarre qu'une fois les étapes ci-dessous terminées. En attendant, le site fonctionne comme avant.

## 1. Supabase (2 minutes)

Supabase › SQL Editor › New query › coller le contenu de `supabase-whatsapp.sql` › Run.

## 2. Meta : WhatsApp Business Platform

> ⚠️ Le numéro utilisé avec l'API ne peut plus servir dans l'appli WhatsApp Business du téléphone. Utilisez de préférence un **second numéro** dédié aux envois automatiques, et gardez +212 6 45 60 73 64 pour discuter avec les clients.

1. Créez un compte sur https://business.facebook.com et faites vérifier l'entreprise (Paramètres › Centre de sécurité).
2. Sur https://developers.facebook.com › Mes apps › Créer une app › type **Entreprise** › ajoutez le produit **WhatsApp**.
3. WhatsApp › Configuration de l'API : ajoutez votre numéro, puis notez **l'identifiant du numéro de téléphone** (Phone number ID).
4. Créez un **jeton d'accès permanent** : Business Manager › Utilisateurs › Utilisateurs système › Ajouter › rôle Admin › Générer un jeton, avec les autorisations `whatsapp_business_messaging` et `whatsapp_business_management`. Ne partagez ce jeton avec personne.
5. Ajoutez un moyen de paiement dans le compte WhatsApp : Meta facture chaque message envoyé avec un modèle.

## 3. Modèle de message (validé par Meta)

WhatsApp Manager › Modèles de messages › Créer :

- **Nom** : `devis_beart`
- **Catégorie** : Utilitaire
- **Langue** : Français
- **En-tête** : Document
- **Corps** (les `{{1}}`, `{{2}}`, `{{3}}` sont remplis automatiquement) :

```
Bonjour {{1}}, merci pour votre demande. Voici votre devis BeART n° {{2}}, d'un montant de {{3}} TTC. L'atelier reste à votre disposition sur ce numéro pour toute question ou pour valider la commande.
```

Facultatif, pour les clients en darija : créez le même modèle `devis_beart` en langue **Arabe** :

```
السلام {{1}}، شكرا على الطلب ديالك. هادا هو عرض الثمن ديال BeART رقم {{2}}، بمبلغ {{3}} شامل الضريبة. الورشة رهن الإشارة فهاد الرقم لأي سؤال ولا باش تأكد الطلب.
```

Attendez que le modèle passe au statut **Approuvé**, en général quelques minutes ou quelques heures.

## 4. Vercel : les réglages à entrer

Vercel › projet artdecoration › Settings › Environment Variables (Production) :

| Nom | Valeur |
|---|---|
| `WHATSAPP_TOKEN` | le jeton permanent de l'étape 2.4 |
| `WHATSAPP_PHONE_ID` | l'identifiant du numéro, étape 2.3 |
| `WHATSAPP_TEMPLATE` | `devis_beart` (facultatif, c'est la valeur par défaut) |
| `WHATSAPP_TEMPLATE_LANG` | `fr` (facultatif) |
| `WHATSAPP_TEMPLATE_LANG_AR` | `ar`, seulement si vous avez créé le modèle en arabe |

Ensuite : Deployments › ⋯ › **Redeploy**.

## 5. Vérifier

- Dans **Atelier › Tarifs**, les prix doivent être remplis. Si le total est à 0, aucun devis n'est envoyé.
- Faites une demande test depuis le site avec votre propre numéro.
- Dans l'atelier, chaque demande indique « Devis envoyé automatiquement sur WhatsApp », ou la raison du non-envoi (contact par e-mail, tarifs vides, refus de Meta…).

## Bon à savoir

- Le devis envoyé est l'estimation automatique, **sans relecture**. Gardez une grille de tarifs à jour.
- Si le client a laissé une adresse e-mail au lieu d'un numéro, rien n'est envoyé : répondez depuis l'atelier.
- Les numéros marocains `06…`, `07…`, `05…` sont convertis automatiquement en `+212…`.
