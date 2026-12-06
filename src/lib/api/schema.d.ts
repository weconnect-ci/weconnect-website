// Fichier généré, ne pas modifier.
// Source : edit-registry.json et openapi.json exportés par le backend (php artisan contracts:export).
// Régénérer : npm run gen:contracts

export interface paths {
    "/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Réalisations publiques, la plus récente d'abord, filtrables par catégorie */
        get: operations["v1.achievements.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/achievements/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fiche d'une réalisation */
        get: operations["v1.achievements.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/board": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Membres du bureau affichés sur le site, dans l'ordre d'affichage
         * @description Seuls les membres du bureau affichés, avec leur consentement, actifs, non supprimés et dont
         *     le poste est actif reviennent (§11.10). Aucune donnée de contact.
         */
        get: operations["v1.board.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/collections/{name}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Éléments publics d'une collection du registre */
        get: operations["v1.collections.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/documents/receipt/{reference}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Reçu PDF (URL signée de 30 minutes) */
        get: operations["v1.documents.receipt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/documents/ticket/{reference}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Billet PDF (URL signée de 30 minutes) */
        get: operations["v1.documents.ticket"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dues/lookup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retrouve les cotisations d'un membre
         * @description Le membre se désigne par son code (WCM-…) et le téléphone de sa fiche. Réponse : son prénom
         *     et ses échéances non payées ou partielles des appels ouverts (`no-store`), avec le reste dû
         *     que le site affiche avant le paiement, ses frais de transaction et le total à payer en ligne
         *     (`amount`, `transaction_fee`, `total`). Erreurs : 404 `member_not_found`, identique que le
         *     code ou le téléphone soit faux ; 422 `validation_failed` ; 429 `too_many_requests` (5 par
         *     minute et 20 par heure par IP, 10 par heure par code membre).
         */
        post: operations["v1.dues.lookup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dues/pay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Paie en ligne le reste dû d'une échéance
         * @description **Aucun montant n'est envoyé** : le serveur facture exactement le reste dû de l'échéance
         *     (Q15), plus les frais de transaction à la charge du payeur (C97) ; un champ `amount` est
         *     ignoré. 201 `{ payment: { reference, amount, redirect_url, confirmation, base_amount,
         *     transaction_fee, total } }`. Erreurs : 404 `member_not_found` (code ou téléphone faux) ; 409
         *     `due_not_payable` (échéance d'un autre membre, payée, exonérée, appel clos, ou reste dû
         *     inférieur au minimum d'un paiement en ligne), 409 `amount_above_limit` (total au-delà du
         *     plafond Mobile Money, 2 000 000 F) ; 422 `validation_failed` ; 429
         *     `too_many_requests` (5 par minute et 20 par heure par IP, 10 par heure par code membre) ;
         *     502 `payment_provider_unavailable` (Jèko n'a pas créé la demande : réessayer) ; 503
         *     `payments_disabled`.
         */
        post: operations["v1.dues.pay"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Événements publics : à venir (le plus proche d'abord), passés (le plus récent d'abord) ou
         *     tous (à venir, puis passés), filtrables par catégorie
         */
        get: operations["v1.events.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fiche d'un événement, ses galeries publiées comprises. Un événement annulé reste accessible */
        get: operations["v1.events.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{slug}/availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Disponibilité d'un événement, lue au montage du formulaire (`no-store`)
         * @description registration_open, closed_reason (cancelled, not_internal, not_open_yet, closed, ended,
         *     no_ticket, sold_out ou null), remaining (places de l'événement, null si illimité),
         *     hold_minutes, currency, et ticket_types : tarifs actifs dont la vente n'est pas finie, ceux à
         *     venir compris (on_sale faux, sales_start_at : « Ventes à partir du … », C57).
         */
        get: operations["v1.events.availability"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{slug}/registrations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Inscrit une personne à un événement (multipart/form-data)
         * @description 201 : tarif payant, `pending_payment` avec la demande de paiement (prix `base_amount`, frais
         *     de transaction `transaction_fee`, `total` à payer) ; tarif gratuit, `confirmed` avec l'URL du
         *     billet. Erreurs : 404 `not_found` ; 409 `registration_closed`, `sold_out`,
         *     `ticket_unavailable`, `already_registered`, `ineligible`, `amount_above_limit` (total au-delà
         *     du plafond Mobile Money, 2 000 000 F) ; 422
         *     `validation_failed` (erreurs par champ, au tutoiement ; photo illisible ou refusée sur
         *     « photo ») ; 429 `too_many_requests` ; 503 `payments_disabled` ou
         *     `payment_provider_unavailable` si le paiement en ligne est coupé.
         */
        post: operations["v1.events.registrations.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/free-pages/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Page libre publiée */
        get: operations["v1.free-pages.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/galleries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Galeries publiques, les plus récentes d'abord */
        get: operations["v1.galleries.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/galleries/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fiche d'une galerie et ses photos dans l'ordre */
        get: operations["v1.galleries.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/membership-applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Enregistre une demande d'adhésion
         * @description Alumni Wecode (`is_alumni` vrai) : `specialty_id` et `cohort_id` obligatoires, la cohorte
         *     étant une cohorte de la spécialité ; sinon ils sont ignorés.
         *
         *     Réponse 201 `{ data: { received: true } }`, sans dédoublonnage visible. Erreurs : 422
         *     `validation_failed` (erreurs par champ, au tutoiement), 429 `too_many_requests` avec
         *     `Retry-After` (3 par minute et par IP, 5 par jour et par e-mail).
         */
        post: operations["v1.membership-applications.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/pages/{page}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Une page du registre : SEO, sections visibles, collections et relations intégrées */
        get: operations["v1.pages.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{reference}/abandon": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Paiement non abouti (page de retour avec `issue=error`)
         * @description Même réponse que le statut. Le paiement est d'abord vérifié auprès de Jèko : réussi, il est
         *     réglé normalement ; sinon il passe à « échoué » ou « annulé » et une inscription en attente
         *     libère aussitôt sa place et son e-mail (`registration.status` = `expired`). Pour une
         *     cotisation, seul le paiement est clos. Idempotent : un paiement déjà clos ou réussi est
         *     renvoyé tel quel. Erreurs : 404 `payment_not_found`, 429 (6 par minute et par référence,
         *     limite partagée avec « Vérifier maintenant »).
         */
        post: operations["v1.payments.abandon"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{reference}/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * « Vérifier maintenant » (page de retour)
         * @description Même réponse que le statut. Un paiement encore en attente est vérifié auprès de Jèko par le
         *     prochain passage du rapprochement (dans la minute) : la page de retour ne règle rien. Erreurs :
         *     404 `payment_not_found`, 429 (6 par minute et par référence).
         */
        post: operations["v1.payments.refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{reference}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Nouvelle tentative de paiement (« Réessayer »)
         * @description Une nouvelle référence, pour le même objet payé, avec le moyen de paiement choisi. 201
         *     `{ reference, redirect_url, confirmation, base_amount, transaction_fee, total }` : les frais
         *     de transaction suivent le réglage en vigueur. Une inscription libérée (expirée, abandonnée,
         *     remplacée) est réactivée pour la durée de réservation s'il reste une place. Erreurs : 404
         *     `payment_not_found`, 409 `sold_out` (plus de place ou quota du tarif atteint), 409
         *     `already_registered` (le même e-mail a une inscription confirmée), 409 `retry_not_allowed`
         *     (déjà payé, inscription confirmée ou close, autre tentative en cours, fenêtre fermée,
         *     échéance soldée), 409 `amount_above_limit` (total au-delà du plafond Mobile Money), 502
         *     `payment_provider_unavailable` (Jèko n'a pas créé la demande), 503
         *     `payments_disabled`, 429 (5 par 10 minutes et par référence).
         */
        post: operations["v1.payments.retry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/{reference}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Statut d'un paiement, pour la page /paiement/retour
         * @description Lecture seule, `Cache-Control: no-store`. La page de retour ne prouve rien : elle interroge
         *     cet endpoint toutes les 2 secondes pendant 60 secondes. Erreur : 404 `payment_not_found`.
         */
        get: operations["v1.payments.status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payments/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * « Vérifier un paiement »
         * @description Référence seule : `{ payment }`. Référence et téléphone qui correspondent : `{ payments }`,
         *     l'historique lié à ce téléphone. Référence inconnue ou téléphone faux : la même 404
         *     `payment_not_found`.
         */
        post: operations["v1.payments.verify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/preview/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["v1.preview.session"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/site": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Réglages, éléments communs et pages libres du pied de page */
        get: operations["v1.site.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sitemap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Plan du site */
        get: operations["v1.sitemap.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/jeko": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Notification de Jèko (TRANSACTION_COMPLETED)
         * @description Le corps brut est signé : en-tête `Jeko-Signature` = HMAC-SHA256 hexadécimal du corps, avec
         *     le secret du webhook ; en-tête `Jeko-Event` = type d'événement. Réponses : 200
         *     `{ status: "accepted" | "already_processed" | "ignored" }`, 401 `invalid_signature`, 413
         *     `payload_too_large`. La notification est journalisée puis traitée en file ; le paiement
         *     n'est réglé qu'après relecture de la demande chez Jèko.
         */
        post: operations["v1.webhooks.jeko"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** AchievementCollection */
        AchievementCollection: components["schemas"]["AchievementResource"][];
        /** AchievementDetailResource */
        AchievementDetailResource: {
            body_html: string;
            category: {
                name: string;
                slug: string;
            };
            cover: components["schemas"]["Media"] | null;
            excerpt: string;
            gallery: {
                items: {
                    caption: string | null;
                    media: components["schemas"]["Media"];
                }[];
            } | null;
            highlights: string[];
            id: number;
            link: {
                label: string;
                url: string;
            } | null;
            period_label: string | null;
            seo: {
                meta_description: string | null;
                meta_title: string | null;
                og_image: components["schemas"]["Media"] | null;
            };
            slug: string;
            sort_date: string | null;
            title: string;
        };
        /** AchievementResource */
        AchievementResource: {
            category: {
                name: string;
                slug: string;
            };
            cover: components["schemas"]["Media"] | null;
            excerpt: string;
            id: number;
            period_label: string | null;
            slug: string;
            sort_date: string | null;
            title: string;
        };
        /**
         * ApiError
         * @description Erreur de l'API : { message, code, errors? }.
         */
        ApiError: {
            /** @enum {string} */
            code: "unauthenticated" | "preview_expired" | "invalid_signature" | "forbidden" | "not_found" | "member_not_found" | "payment_not_found" | "method_not_allowed" | "registration_closed" | "sold_out" | "ticket_unavailable" | "already_registered" | "ineligible" | "retry_not_allowed" | "due_not_payable" | "amount_above_limit" | "conflict" | "payload_too_large" | "validation_failed" | "unknown_zone" | "too_many_requests" | "server_error" | "payment_provider_unavailable" | "payments_disabled";
            /** @description Présent seulement pour une erreur 422 : messages par champ. */
            errors?: {
                [key: string]: string[];
            };
            /** @description Message en français, affichable. */
            message: string;
        };
        /** ApplicationReceivedResource */
        ApplicationReceivedResource: {
            received: boolean;
        };
        /** AvailabilityResource */
        AvailabilityResource: {
            /** @enum {string|null} */
            closed_reason: "cancelled" | "not_internal" | "not_open_yet" | "closed" | "ended" | "no_ticket" | "sold_out" | null;
            /** @constant */
            currency: "XOF";
            hold_minutes: number;
            registration_open: boolean;
            remaining: number | null;
            ticket_types: {
                available: boolean;
                /** @enum {string} */
                eligibility: "everyone" | "alumni" | "members";
                id: number;
                name: string;
                on_sale: boolean;
                price: number;
                remaining: number | null;
                sales_end_at: string | null;
                sales_start_at: string | null;
                total: number;
                transaction_fee: number;
            }[];
        };
        /** BoardResource */
        BoardResource: {
            cohort: {
                name: string;
            } | null;
            company: string | null;
            first_name: string;
            job_title: string | null;
            last_name: string;
            linkedin_url: string | null;
            photo: components["schemas"]["Media"] | null;
            position: {
                name: string;
            };
            specialty: {
                title: string;
            } | null;
        }[];
        /** CollectionItemsResource */
        CollectionItemsResource: {
            [key: string]: unknown;
        }[];
        /** DuePaymentResource */
        DuePaymentResource: {
            payment: {
                amount: number;
                base_amount: number;
                /** @enum {string} */
                confirmation: "redirect" | "ussd";
                redirect_url: string | null;
                reference: string;
                total: number;
                transaction_fee: number;
            };
        };
        /** DuesLookupResource */
        DuesLookupResource: {
            /** @constant */
            currency: "XOF";
            dues: {
                amount: number;
                amount_due: number;
                amount_paid: number;
                campaign: {
                    due_date: string;
                    title: string;
                };
                id: number;
                payable_online: boolean;
                remaining: number;
                /** @enum {string} */
                status: "unpaid" | "partial";
                total: number;
                transaction_fee: number;
            }[];
            member: {
                first_name: string;
            };
        };
        /** EventCollection */
        EventCollection: components["schemas"]["EventResource"][];
        /** EventDetailResource */
        EventDetailResource: {
            body_html: string;
            category: {
                name: string;
                slug: string;
            } | null;
            city: string | null;
            cover: components["schemas"]["Media"] | null;
            /** @constant */
            currency: "XOF";
            date_tbc: boolean;
            ends_at: string | null;
            excerpt: string;
            /** @enum {string|null} */
            format: "in_person" | "online" | "hybrid" | null;
            galleries: {
                cover: components["schemas"]["Media"] | null;
                description: string | null;
                event: {
                    slug: string;
                    title: string;
                } | null;
                items: {
                    caption: string | null;
                    media: components["schemas"]["Media"];
                }[];
                items_count: number;
                slug: string;
                taken_on: string | null;
                title: string;
            }[];
            id: number;
            is_featured: boolean;
            map_url: string | null;
            price_from: number | null;
            registration: {
                closes_at: string | null;
                external_url: string | null;
                /** @enum {string} */
                mode: "none" | "internal" | "external";
                opens_at: string | null;
            };
            seo: {
                meta_description: string | null;
                meta_title: string | null;
                og_image: components["schemas"]["Media"] | null;
            };
            slug: string;
            starts_at: string | null;
            /** @enum {string} */
            status: "scheduled" | "cancelled";
            /** @enum {string} */
            temporal: "upcoming" | "past";
            ticket_types: {
                description: string | null;
                /** @enum {string} */
                eligibility: "everyone" | "alumni" | "members";
                id: number;
                name: string;
                on_sale: boolean;
                price: number;
                sales_end_at: string | null;
                sales_start_at: string | null;
                total: number;
                transaction_fee: number;
            }[];
            title: string;
            venue_address: string | null;
            venue_name: string | null;
        };
        /** EventResource */
        EventResource: {
            category: {
                name: string;
                slug: string;
            } | null;
            city: string | null;
            cover: components["schemas"]["Media"] | null;
            /** @constant */
            currency: "XOF";
            date_tbc: boolean;
            ends_at: string | null;
            excerpt: string;
            /** @enum {string|null} */
            format: "in_person" | "online" | "hybrid" | null;
            id: number;
            is_featured: boolean;
            price_from: number | null;
            registration: {
                closes_at: string | null;
                external_url: string | null;
                /** @enum {string} */
                mode: "none" | "internal" | "external";
                opens_at: string | null;
            };
            slug: string;
            starts_at: string | null;
            /** @enum {string} */
            status: "scheduled" | "cancelled";
            /** @enum {string} */
            temporal: "upcoming" | "past";
            title: string;
            venue_name: string | null;
        };
        /** FreePageResource */
        FreePageResource: {
            content_html: string;
            id: number;
            seo: {
                meta_description: string | null;
                meta_title: string | null;
            };
            title: string;
            updated_at: string;
        };
        /** GalleryCollection */
        GalleryCollection: components["schemas"]["GalleryResource"][];
        /** GalleryDetailResource */
        GalleryDetailResource: {
            cover: components["schemas"]["Media"] | null;
            description: string | null;
            event: {
                slug: string;
                title: string;
            } | null;
            id: number;
            items: {
                caption: string | null;
                media: components["schemas"]["Media"];
            }[];
            items_count: number;
            slug: string;
            taken_on: string | null;
            title: string;
        };
        /** GalleryResource */
        GalleryResource: {
            cover: components["schemas"]["Media"] | null;
            description: string | null;
            event: {
                slug: string;
                title: string;
            } | null;
            id: number;
            items_count: number;
            slug: string;
            taken_on: string | null;
            title: string;
        };
        /**
         * LookupDuesRequest
         * @description Corps de POST /dues/lookup : code membre et téléphone (le format est normalisé par l'annuaire
         *     des membres ; un format faux donne la même 404 qu'un code inconnu).
         */
        LookupDuesRequest: {
            member_code: string;
            phone: string;
        };
        /**
         * Media
         * @description Image de la médiathèque, partout où l'API sert une image (§6.1).
         */
        Media: {
            alt: string;
            caption: string | null;
            credit: string | null;
            focal: {
                x: number;
                y: number;
            };
            height: number;
            id: number;
            /** @description Largeur inférieure à 1080 px : jamais en plein écran. */
            is_low_res: boolean;
            /** @description Aperçu flou (LQIP) en data URI WebP. */
            placeholder: string | null;
            /** @description Variante JPEG (1 200 px au plus) pour og:image et twitter:image ; null si elle n’est pas encore produite. */
            share: {
                height: number;
                /** Format: uri */
                url: string;
                width: number;
            } | null;
            variants: {
                large: {
                    /** Format: uri */
                    url: string;
                    width: number;
                };
                medium: {
                    /** Format: uri */
                    url: string;
                    width: number;
                };
                thumb: {
                    /** Format: uri */
                    url: string;
                    width: number;
                };
            };
            width: number;
        };
        /** MediaVariant */
        MediaVariant: {
            /** Format: uri */
            url: string;
            width: number;
        };
        /** PageResource */
        PageResource: {
            collections: Record<string, never> | {
                [key: string]: {
                    [key: string]: unknown;
                }[];
            };
            key: string;
            relations: Record<string, never> | {
                [key: string]: unknown;
            };
            sections: {
                content: {
                    [key: string]: unknown;
                };
                id: number | null;
                key: string;
            }[];
            seo: {
                meta_description: string | null;
                meta_title: string | null;
                og_image: components["schemas"]["Media"] | null;
            };
        };
        /**
         * PayDueRequest
         * @description Corps de POST /dues/pay. **Aucun montant** : un champ « amount » envoyé est ignoré, le serveur
         *     prend le reste dû de l'échéance (Q15).
         */
        PayDueRequest: {
            /** @enum {unknown} */
            consent: "yes" | "on" | "1" | 1 | "true" | true;
            due_id: number;
            member_code: string;
            payment_method: components["schemas"]["PaymentMethod"];
            phone: string;
        };
        /** PaymentAttemptResource */
        PaymentAttemptResource: {
            base_amount: number;
            /** @enum {string} */
            confirmation: "redirect" | "ussd";
            redirect_url: string | null;
            reference: string;
            total: number;
            transaction_fee: number;
        };
        /**
         * PaymentMethod
         * @description Moyens de paiement mobile proposés par Jèko (fiche §2, SPEC §4.2). « jeko » et « pi » existent chez Jèko mais ne sont pas proposés.
         * @enum {string}
         */
        PaymentMethod: "wave" | "orange" | "mtn" | "moov" | "djamo";
        /** PaymentStatusResource */
        PaymentStatusResource: {
            amount: number;
            base_amount: number;
            /** @constant */
            currency: "XOF";
            documents: {
                receipt_url: string | null;
                ticket_url: string | null;
            };
            expires_at: string | null;
            payable: {
                label: string;
                type: string;
            };
            /** @enum {string|null} */
            payment_method: "wave" | "orange" | "mtn" | "moov" | "djamo" | null;
            reference: string;
            registration: {
                reference: string | null;
                status: string | null;
            } | null;
            retry_allowed: boolean;
            /** @enum {string} */
            status: "pending" | "success" | "failed" | "cancelled";
            total: number;
            transaction_fee: number;
        };
        /** PreviewSessionResource */
        PreviewSessionResource: {
            changeset: {
                changes_count: number;
                id: number;
            };
            scope: string;
            user: {
                name: string;
            };
        };
        /** RegistrationCreatedResource */
        RegistrationCreatedResource: {
            expires_at: string | null;
            payment: {
                base_amount: number;
                /** @enum {string} */
                confirmation: "redirect" | "ussd";
                /** @enum {string|null} */
                error: "payment_provider_unavailable" | null;
                redirect_url: string | null;
                reference: string;
                total: number;
                transaction_fee: number;
            } | null;
            reference: string;
            /** @enum {string} */
            status: "pending_payment" | "confirmed";
            ticket_url: string | null;
        };
        /**
         * RetryPaymentRequest
         * @description « Réessayer » (POST /payments/{reference}/retry, §6.4) : le moyen de paiement de la nouvelle
         *     tentative (wave, orange, mtn, moov ou djamo). Aucun montant : le serveur prend le montant dû.
         */
        RetryPaymentRequest: {
            payment_method: components["schemas"]["PaymentMethod"];
        };
        /** SitemapResource */
        SitemapResource: {
            path: string;
            updated_at: string | null;
        }[];
        /** SiteResource */
        SiteResource: {
            contact: {
                [key: string]: unknown;
            };
            footer_pages: {
                slug: string;
                title: string;
            }[];
            identity: {
                [key: string]: unknown;
            };
            layout: {
                errors: {
                    [key: string]: string;
                };
                footer: {
                    [key: string]: unknown;
                };
                header: {
                    [key: string]: unknown;
                };
                payments: {
                    [key: string]: string;
                };
                ui: {
                    [key: string]: string;
                };
            };
            legal: {
                [key: string]: string | null;
            };
            payer_fees: {
                enabled: boolean;
            };
            seo: {
                [key: string]: unknown;
            };
            social: {
                [key: string]: string | null;
            };
        };
        /**
         * StoreMembershipApplicationRequest
         * @description Formulaire « Rejoindre » (POST /api/v1/membership-applications, §6.4), appelé par le navigateur
         *     sans jeton : CORS, limite « application » (3/min par IP, 5/jour par e-mail), champ piège
         *     « website » et consentement obligatoire (§6.2).
         *
         *     Champs (JSON) : join_profile (clé d'un profil visible), first_name, last_name, email, phone
         *     (obligatoire, Q21), is_alumni (booléen JSON, ou « 1 », « true », « on » ; faux si absent),
         *     specialty_id et cohort_id (obligatoires si is_alumni, la cohorte étant une cohorte proposée de la
         *     spécialité ; exclus sinon, C93 : même règle que l'inscription à un événement), message (2 000
         *     caractères au plus), consent (accepté), website (doit rester vide).
         *
         *     Champ piège rempli : aucune règle n'est appliquée et la demande n'est pas enregistrée ; la
         *     réponse est la même qu'un succès (rien n'est révélé au robot). Les messages tutoient (§12.1).
         */
        StoreMembershipApplicationRequest: {
            /** @description Obligatoire si is_alumni (une cohorte de la spécialité), ignorée sinon. */
            cohort_id?: number | null;
            /** @enum {unknown} */
            consent: "yes" | "on" | "1" | 1 | "true" | true;
            /** Format: email */
            email: string;
            first_name: string;
            is_alumni?: boolean;
            join_profile: string;
            last_name: string;
            message?: string | null;
            phone: string;
            /** @description Obligatoire si is_alumni, ignorée sinon. */
            specialty_id?: number | null;
            /** @description Champ piège : rempli, la demande n'arrive jamais jusqu'ici (aucune règle appliquée). */
            website?: string | null;
        };
        /**
         * StoreRegistrationRequest
         * @description Formulaire d'inscription (POST /api/v1/events/{slug}/registrations, §6.4), appelé par le
         *     navigateur sans jeton, en multipart/form-data : CORS, limite « registration ».
         *
         *     Champs : ticket_type_id, first_name, last_name, email, phone, photo (JPEG, PNG ou WebP, 5 Mo au
         *     plus), is_alumni (1/0, true/false), specialty_id et cohort_id (obligatoires si is_alumni ; la
         *     cohorte est une cohorte de la spécialité, mêmes listes que les membres ; ignorés sinon),
         *     payment_method (obligatoire si le tarif est payant : wave, orange, mtn, moov ou djamo ; ignoré
         *     pour un tarif gratuit), consent (accepté), website (champ piège : doit rester vide).
         *
         *     Champ piège rempli : 422 sur « website », rien n'est enregistré (une fausse réussite n'aurait ni
         *     référence ni paiement à montrer). Les messages tutoient (§12.1). Le tarif inconnu, fermé ou
         *     d'un autre événement n'est pas une erreur de saisie : la transaction le refuse en 409.
         */
        StoreRegistrationRequest: {
            cohort_id?: string;
            /** @enum {unknown} */
            consent: "yes" | "on" | "1" | 1 | "true" | true;
            /** Format: email */
            email: string;
            first_name: string;
            is_alumni?: boolean;
            last_name: string;
            payment_method?: string;
            phone: string;
            /**
             * Format: binary
             * @description Maximum file size: 5120 kilobytes.
             */
            photo: string;
            specialty_id?: string;
            ticket_type_id: number;
            website?: string;
        };
        /** VerifiedPaymentHistoryResource */
        VerifiedPaymentHistoryResource: {
            payments: {
                amount: number;
                /** @enum {string} */
                channel: "jeko" | "cash" | "bank_transfer" | "other";
                /** @constant */
                currency: "XOF";
                label: string;
                paid_at: string | null;
                /** @enum {string|null} */
                payment_method: "wave" | "orange" | "mtn" | "moov" | "djamo" | null;
                reference: string;
                /** @enum {string} */
                status: "pending" | "success" | "failed" | "cancelled";
            }[];
        };
        /** VerifiedPaymentResource */
        VerifiedPaymentResource: {
            payment: {
                amount: number;
                /** @enum {string} */
                channel: "jeko" | "cash" | "bank_transfer" | "other";
                /** @constant */
                currency: "XOF";
                label: string;
                paid_at: string | null;
                /** @enum {string|null} */
                payment_method: "wave" | "orange" | "mtn" | "moov" | "djamo" | null;
                reference: string;
                /** @enum {string} */
                status: "pending" | "success" | "failed" | "cancelled";
            };
        };
        /**
         * VerifyPaymentRequest
         * @description « Vérifier un paiement » (POST /payments/verify, §6.4) : la référence (WCP-…), et le téléphone
         *     pour l'historique. Limites « payment-verify » : 10 par minute et 60 par heure et par IP, 20 par
         *     heure et par référence.
         */
        VerifyPaymentRequest: {
            phone?: string | null;
            reference: string;
        };
        /** WebhookAckResource */
        WebhookAckResource: {
            /** @enum {string} */
            status: "accepted" | "already_processed" | "ignored";
        };
    };
    responses: {
        /** @description Validation error */
        ValidationException: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @description A detailed description of each field that failed validation. */
                    errors: {
                        [key: string]: string[];
                    };
                    /** @description Errors overview. */
                    message: string;
                };
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    "v1.achievements.index": {
        parameters: {
            query?: {
                category?: string | null;
                page?: number | null;
                per_page?: number | null;
            };
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `AchievementResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AchievementCollection"];
                        meta: {
                            categories: string;
                            pagination: {
                                last_page: number;
                                page: number;
                                per_page: number;
                                total: number;
                            };
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.achievements.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `AchievementDetailResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AchievementDetailResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.board.index": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `BoardResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["BoardResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.collections.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                name: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `CollectionItemsResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["CollectionItemsResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.documents.receipt": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reference: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.documents.ticket": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reference: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.dues.lookup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LookupDuesRequest"];
            };
        };
        responses: {
            /** @description `DuesLookupResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DuesLookupResource"];
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.dues.pay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayDueRequest"];
            };
        };
        responses: {
            /** @description `DuePaymentResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DuePaymentResource"];
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.events.index": {
        parameters: {
            query?: {
                category?: string | null;
                page?: number | null;
                per_page?: number | null;
                scope?: "upcoming" | "past" | "all" | null;
            };
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `EventResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventCollection"];
                        meta: {
                            pagination: {
                                last_page: number;
                                page: number;
                                per_page: number;
                                total: number;
                            };
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.events.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `EventDetailResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventDetailResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.events.availability": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `AvailabilityResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AvailabilityResource"];
                    };
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.events.registrations.store": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["StoreRegistrationRequest"];
            };
        };
        responses: {
            /** @description `RegistrationCreatedResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["RegistrationCreatedResource"];
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.free-pages.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `FreePageResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["FreePageResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.galleries.index": {
        parameters: {
            query?: {
                page?: number | null;
                per_page?: number | null;
            };
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `GalleryResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["GalleryCollection"];
                        meta: {
                            pagination: {
                                last_page: number;
                                page: number;
                                per_page: number;
                                total: number;
                            };
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.galleries.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `GalleryDetailResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["GalleryDetailResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.membership-applications.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreMembershipApplicationRequest"];
            };
        };
        responses: {
            /** @description `ApplicationReceivedResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ApplicationReceivedResource"];
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.pages.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path: {
                page: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PageResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PageResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.payments.abandon": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reference: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PaymentStatusResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PaymentStatusResource"];
                    };
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.payments.refresh": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reference: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PaymentStatusResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PaymentStatusResource"];
                    };
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.payments.retry": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reference: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RetryPaymentRequest"];
            };
        };
        responses: {
            /** @description `PaymentAttemptResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PaymentAttemptResource"];
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.payments.status": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reference: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PaymentStatusResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PaymentStatusResource"];
                    };
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.payments.verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyPaymentRequest"];
            };
        };
        responses: {
            /**
             * @description `VerifiedPaymentResource`
             *
             *     `VerifiedPaymentHistoryResource`
             */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["VerifiedPaymentResource"];
                    } | {
                        data: components["schemas"]["VerifiedPaymentHistoryResource"];
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.preview.session": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PreviewSessionResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PreviewSessionResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.site.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `SiteResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SiteResource"];
                        meta: {
                            registry_hash: string;
                        } | {
                            preview: {
                                changeset_id: number;
                                draft_only: unknown[];
                                scope: string;
                            } | null;
                            registry_hash: string;
                        };
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.sitemap.show": {
        parameters: {
            query?: never;
            header?: {
                /** @description Jeton d'aperçu (JWT HS256, §8.3), envoyé par le serveur Next en mode brouillon. Revérifié à chaque appel : le lot du titulaire est superposé au contenu publié, une fiche non publiée est servie par son slug, et la réponse porte Cache-Control: no-store. Absent ou vide : contenu publié seul. */
                "X-WC-Preview"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `SitemapResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SitemapResource"];
                    };
                };
            };
            /** @description Jeton serveur absent ou faux (unauthenticated), ou jeton d’aperçu expiré ou invalide (preview_expired). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Jeton d’aperçu valide, mais permission retirée (forbidden). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "v1.webhooks.jeko": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `WebhookAckResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookAckResource"];
                };
            };
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
}
