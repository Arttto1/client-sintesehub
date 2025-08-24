import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('users').del();

  // Inserts seed entries
  await knex('users').insert([
    {
      id: '11111111-1111-1111-1111-111111111111',
      username: 'sintese',
      name: 'Sintese Digital',
      niche: 'odontologia',
      whatsapp_connected: false,
      instance_token: '4355f545-2741-4da9-a9bf-53cd983df31e',
      agent_webhook:
        'https://webhooksintese.gruposintesedigital.com/webhook/teste-arthur',
      password: '$2a$12$eUM9dXCNLaQi2Y2DlAwQ7eXpteN3tgWgd5RFpkvzfUqR3nYqF6r0O',
      password_visible: 'sintese',
      created_at: new Date(),
      updated_at: new Date(),
    },
  ]);
}
