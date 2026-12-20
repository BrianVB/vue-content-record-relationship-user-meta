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

        const contentRelationshipTypeSettingsDataModel =
            contentRecordRelationshipContext.createContentRelationshipTypeSettingsDataModel()!;
        expect(contentRelationshipTypeSettingsDataModel).toBeInstanceOf(UserMetaDataModel);
        expect(resourceFactory).toHaveBeenCalledWith(
            expect.objectContaining({ baseUrl: '/user-meta/api/v1', name: 'user-metas' })
        );
        expect(contentRelationshipTypeSettingsDataModel.primaryKeyValue).toBe(
            'content/relationshipTypes'
        );
        expect(contentRelationshipTypeSettingsDataModel.getAttributeLabel('value')).toBe(
            'Relationship Types'
        );
        await contentRelationshipTypeSettingsDataModel.load(
            contentRelationshipTypeSettingsDataModel.primaryKeyValue!
        );
        expect(contentRelationshipTypeSettingsDataModel.attributes.value).toEqual([
            { relationshipTypeId: 5 },
        ]);

        const defaultRelationshipTypesDataModel =
            contentRecordRelationshipContext.createDefaultRelationshipTypesDataModel()!;
        expect(defaultRelationshipTypesDataModel).toBeInstanceOf(UserMetaDataModel);
        expect(defaultRelationshipTypesDataModel.primaryKeyValue).toBe(
            'content/defaultRelationshipIdForContentType'
        );
        await defaultRelationshipTypesDataModel.load(
            defaultRelationshipTypesDataModel.primaryKeyValue!
        );
        expect(view).toHaveBeenLastCalledWith('content/defaultRelationshipIdForContentType');
        expect(defaultRelationshipTypesDataModel.attributes.value).toEqual({ journal: 5 });
    });
});
