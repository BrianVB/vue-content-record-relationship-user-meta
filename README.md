# vue-content-record-relationship-user-meta (`@au/vue-content-record-relationship-user-meta`)

Keeps each user's relationship type settings in their user meta, for vue-content-record-relationship: which relationship types are offered for which content (`content/relationshipTypes`), and the type a new relationship starts with on each content type (`content/defaultRelationshipIdForContentType`). Plan: `../plans/completed/2026-12-20-content-relationships.md`.

## Setup

Install after vue-user-meta and vue-content-record-relationship:

```ts
app.use(createUserMetaPlugin());
app.use(createContentRecordRelationshipPlugin());
app.use(createContentRecordRelationshipUserMetaPlugin());
```

It sets both settings' data models to vue-user-meta's `UserMetaDataModel` at those keys (`CONTENT_RELATIONSHIP_TYPE_SETTINGS_META_KEY`, `DEFAULT_RELATIONSHIP_TYPES_META_KEY`), so the Related Content box reads them and both settings boxes show on the content settings page. The user meta API checks what's saved (only the user's own relationship types).

## Development

```sh
npm install
npm run typecheck
npm test   # Vitest: the plugin sets both settings' data models
```
