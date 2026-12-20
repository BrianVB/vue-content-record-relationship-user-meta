import { getContentRecordRelationship } from '@au/vue-content-record-relationship';
import type {
    ContentRelationshipTypeSetting,
    DefaultRelationshipTypeIds,
} from '@au/vue-content-record-relationship';
import { getUserMeta } from '@au/vue-user-meta';
import type { App, Plugin } from 'vue';

/**
 * The user meta key the relationship type settings are kept at, as the server's
 * `AbstractContentRelationshipTypeHelper::KEY`.
 */
export const CONTENT_RELATIONSHIP_TYPE_SETTINGS_META_KEY = 'content/relationshipTypes';

/**
 * The user meta key the default relationship types are kept at, as the server's
 * `AbstractContentRelationshipTypeHelper::DEFAULT_KEY`.
 */
export const DEFAULT_RELATIONSHIP_TYPES_META_KEY = 'content/defaultRelationshipIdForContentType';

/**
 * Creates the plugin: each user's relationship type settings and default relationship types are
 * kept in their user meta. Install it after vue-user-meta and vue-content-record-relationship.
 * @returns The plugin
 */
export function createContentRecordRelationshipUserMeta(): Plugin {
    return {
        install(app: App) {
            const userMeta = getUserMeta(app);
            const context = getContentRecordRelationship(app);
            context.setContentRelationshipTypeSettingsDataModel(() =>
                userMeta.createUserMetaDataModel<ContentRelationshipTypeSetting[]>(
                    CONTENT_RELATIONSHIP_TYPE_SETTINGS_META_KEY,
                    {
                        label: 'Relationship Types',
                        hint: 'Which relationship types are offered for which of your content.',
                    }
                )
            );
            context.setDefaultRelationshipTypesDataModel(() =>
                userMeta.createUserMetaDataModel<DefaultRelationshipTypeIds>(
                    DEFAULT_RELATIONSHIP_TYPES_META_KEY,
                    {
                        label: 'Default Relationship Types',
                        hint: 'The relationship type a new relationship starts with on each content type.',
                    }
                )
            );
        },
    };
}
