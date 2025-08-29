import * as dotenv from "dotenv"
dotenv.config()

export const config = {
      GOOGLE_CLIENT_ID : process.env.GOOGLE_CLIENT_ID as string,
      GOOGLE_CLIENT_SECRET : process.env.GOOGLE_CLIENT_SECRET  as string,
      OPENAI_API_KEY : process.env.OPENAI_API_KEY
}