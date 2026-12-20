// @vitest-environment happy-dom
import { createApiPlugin } from '@au/vue-api';
import { createBlockRegistryPlugin } from '@au/vue-block';
import {
    createContentRecordRelationshipPlugin,
    getContentRecordRelationshipContext,
} from '@au/vue-content-record-relationship';
import { createUserMetaPlugin, UserMetaDataModel } from '@au/vue-user-meta';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from 'vue';
import { createContentRecordRelationshipUserMetaPlugin } from '../src/plugin';

describe('createContentRecordRelationshipUserMetaPlugin', () => {
    it("keeps both relationship type settings in the user's meta, at their keys", async () => {
        const view = vi.fn(async (key: string) => ({
            key,
            value:
                key === 'content/relationshipTypes' ? [{ relationshipTypeId: 5 }] : { journal: 5 },
        }));
        const resourceFactory = vi.fn((_resource: { baseUrl: string; name: string }) => ({ view }));
        const app = createApp({});
        app.use(createApiPlugin({ client: {} as never, resourceFactory: resourceFactory as never }))
            .use(createUserMetaPlugin())
            .use(createBlockRegistryPlugin())
            .use(createContentRecordRelationshipPlugin())
            .use(createContentRecordRelationshipUserMetaPlugin());
        const contentRecordRelationshipContext = getContentRecordRelationshipContext(app);

        const settings =
            contentRecordRelationshipContext.createContentRelationshipTypeSettingsDataModel()!;
        expect(settings).toBeInstanceOf(UserMetaDataModel);
        expect(resourceFactory).toHaveBeenCalledWith(
            expect.objectContaining({ baseUrl: '/user-meta/api/v1', name: 'user-metas' })
        );
        expect(settings.primaryKeyValue).toBe('content/relationshipTypes');
        expect(settings.getAttributeLabel('value')).toBe('Relationship Types');
        await settings.load(settings.primaryKeyValue!);
        expect(settings.attributes.value).toEqual([{ relationshipTypeId: 5 }]);

        const defaults =
            contentRecordRelationshipContext.createDefaultRelationshipTypesDataModel()!;
        expect(defaults).toBeInstanceOf(UserMetaDataModel);
        expect(defaults.primaryKeyValue).toBe('content/defaultRelationshipIdForContentType');
        await defaults.load(defaults.primaryKeyValue!);
        expect(view).toHaveBeenLastCalledWith('content/defaultRelationshipIdForContentType');
        expect(defaults.attributes.value).toEqual({ journal: 5 });
    });
});
