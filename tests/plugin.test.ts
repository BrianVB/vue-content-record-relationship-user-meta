// @vitest-environment happy-dom
import { createApi } from '@au/vue-api';
import { createBlockRegistry } from '@au/vue-block';
import {
    createContentRecordRelationship,
    getContentRecordRelationship,
} from '@au/vue-content-record-relationship';
import { createUserMeta, UserMetaDataModel } from '@au/vue-user-meta';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from 'vue';
import { createContentRecordRelationshipUserMeta } from '../src/plugin';

describe('createContentRecordRelationshipUserMeta', () => {
    it("keeps both relationship type settings in the user's meta, at their keys", async () => {
        const view = vi.fn(async (key: string) => ({
            key,
            value:
                key === 'content/relationshipTypes' ? [{ relationshipTypeId: 5 }] : { journal: 5 },
        }));
        const resourceFactory = vi.fn((_resource: { baseUrl: string; name: string }) => ({ view }));
        const app = createApp({});
        app.use(createApi({ client: {} as never, resourceFactory: resourceFactory as never }))
            .use(createUserMeta())
            .use(createBlockRegistry())
            .use(createContentRecordRelationship())
            .use(createContentRecordRelationshipUserMeta());
        const context = getContentRecordRelationship(app);

        const settings = context.createContentRelationshipTypeSettingsDataModel()!;
        expect(settings).toBeInstanceOf(UserMetaDataModel);
        expect(resourceFactory).toHaveBeenCalledWith(
            expect.objectContaining({ baseUrl: '/user-meta/api/v1', name: 'user-metas' })
        );
        expect(settings.primaryKeyValue).toBe('content/relationshipTypes');
        expect(settings.getAttributeLabel('value')).toBe('Relationship Types');
        await settings.load(settings.primaryKeyValue!);
        expect(settings.attributes.value).toEqual([{ relationshipTypeId: 5 }]);

        const defaults = context.createDefaultRelationshipTypesDataModel()!;
        expect(defaults).toBeInstanceOf(UserMetaDataModel);
        expect(defaults.primaryKeyValue).toBe('content/defaultRelationshipIdForContentType');
        await defaults.load(defaults.primaryKeyValue!);
        expect(view).toHaveBeenLastCalledWith('content/defaultRelationshipIdForContentType');
        expect(defaults.attributes.value).toEqual({ journal: 5 });
    });
});
