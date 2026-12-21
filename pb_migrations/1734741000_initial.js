migrate((app) => {
  const users = app.findCollectionByNameOrId('users');
  users.listRule = 'id = @request.auth.id';
  users.viewRule = 'id = @request.auth.id';
  users.createRule = '';
  users.updateRule = 'id = @request.auth.id';
  users.deleteRule = 'id = @request.auth.id';
  app.save(users);
  const workspaces = new Collection({
    type: 'base', name: 'workspaces',
    listRule: 'owner = @request.auth.id && @request.auth.id != ""',
    viewRule: 'owner = @request.auth.id && @request.auth.id != ""',
    createRule: 'owner = @request.auth.id && @request.auth.id != ""',
    updateRule: 'owner = @request.auth.id && @request.auth.id != ""',
    deleteRule: 'owner = @request.auth.id && @request.auth.id != ""',
    fields: [
      { type: 'relation', name: 'owner', required: true, collectionId: users.id, maxSelect: 1, cascadeDelete: true },
      { type: 'text', name: 'name', required: true, max: 120 },
      { type: 'text', name: 'problem', max: 10000 },
      { type: 'json', name: 'data' },
      { type: 'file', name: 'files', protected: true, maxSelect: 10, maxSize: 10485760, mimeTypes: ['image/png','image/jpeg','application/pdf','text/plain'] }
    ],
    indexes: ['CREATE INDEX idx_workspaces_owner ON workspaces (owner)']
  });
  app.save(workspaces);
}, (app) => {
  app.delete(app.findCollectionByNameOrId('workspaces'));
});
