migrate((app) => {
  const workspaces=app.findCollectionByNameOrId('workspaces');
  workspaces.fields.getByName('files').protected=true;
  app.save(workspaces);
}, (app) => {
  const workspaces=app.findCollectionByNameOrId('workspaces');
  workspaces.fields.getByName('files').protected=false;
  app.save(workspaces);
});
