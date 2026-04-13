import { defineConfig } from 'prisma'

export default defineConfig({
  datasource: {
    db: {
      url: 'file:./dev.db'
    }
  }
})