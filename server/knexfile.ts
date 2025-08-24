import { Knex } from 'knex';

const config: { [key: string]: Knex.Config } = {
  development: {
    client: 'pg',
    connection:
      'postgresql://postgres:Mamaopapaia1@@db.veblpswopcmvguxonxxw.supabase.co:5432/postgres',
  },
};
module.exports = config;
