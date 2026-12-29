import {getConnectionString} from "@netlify/database"
import pg from "pg"
let pool,ready
const schema=`
CREATE TABLE IF NOT EXISTS users(id text primary key,name text not null,kelas text not null,absen text not null,password text not null,login text unique not null);
CREATE TABLE IF NOT EXISTS sessions(token text primary key,uid text not null,owner text not null,expires double precision not null);
CREATE TABLE IF NOT EXISTS events(seq serial primary key,id text unique not null,uid text not null,kind text not null,val text not null,at double precision not null,sent integer not null default 0);
CREATE INDEX IF NOT EXISTS user_events ON events(uid,kind);
CREATE TABLE IF NOT EXISTS settings(key text primary key,val text not null);
CREATE TABLE IF NOT EXISTS limits(id text primary key,total integer not null);
CREATE TABLE IF NOT EXISTS uploads(path text primary key,body bytea not null);`
export async function init(){
 pool??=new pg.Pool({connectionString:process.env.DATABASE_URL||process.env.NETLIFY_DB_URL||getConnectionString(),max:3,connectionTimeoutMillis:10000})
 ready??=pool.query(schema).catch(err=>{ready=null;throw err})
 await ready
}
export function db(sql,...args){
 let i=0
 const query=sql.replaceAll("?",()=>"$"+(++i))
 const runQuery=(c=pool)=>c.query(query,args)
 return {runQuery,first:async()=> (await runQuery()).rows[0],all:async()=>({results:(await runQuery()).rows}),run:async()=>({meta:{changes:(await runQuery()).rowCount}})}
}
export async function batch(list){
 const c=await pool.connect()
 try{await c.query("BEGIN");for(const s of list)await s.runQuery(c);await c.query("COMMIT")}
 catch(err){await c.query("ROLLBACK");throw err}finally{c.release()}
}
export const bucket={
 get:path=>db("SELECT body FROM uploads WHERE path=?",path).first(),
 put:(path,data)=>db("INSERT INTO uploads VALUES(?,?)",path,Buffer.from(data)).run(),
 delete:path=>db("DELETE FROM uploads WHERE path=?",path).run()
}
