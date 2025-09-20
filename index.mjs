import dotenv from "dotenv";


dotenv.config();

export const OPENAI_API_KEY = process.env.OPENAI_API_KEY
export const OPENAI_MODEL = process.env.OPENAI_MODEL
export const PINECONE_API_KEY = process.env.PINECONE_API_KEY
export const OPENAI_EMBEDDING = process.env.EMBEDDING_MODEL
export const PINECONE_INDEX_NAME = process.env.INDEX_NAME