import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Pelicula } from './pelicula.js'

const peliculaCollection = client.db('cine-db').collection('peliculas')

async function handleInsertPeliculaRequest(req, res) {
    let datos = req.body
    let pelicula = Pelicula
    
    pelicula.nombre = datos.nombre
    pelicula.generos = datos.generos
    pelicula.anioEstreno = datos.anioEstreno

    try {
        let resultado = await peliculaCollection.insertOne(pelicula);

        if (!resultado.insertedId) {
            return res.status(400).send('La Pelicula no fue creada lo que evita que se guarde en la base de datos');
        }
        return res.status(201).send({ mensaje: 'La Pelicula fue creada y agregada a la base de datos', resultado });
    } 
    catch (e) {
        return res.status(500).send({ error: 'Problema ocurrido en el servidor al intentar guardar la pelicula' });
    }
}

async function handleGetPeliculasRequest(req, res) {
    try {
        let peliculas = await peliculaCollection.find({}).toArray();
        return res.status(200).send(peliculas);
    } 
    catch (e) {
        return res.status(500).send({ error: "Al tratar de obtener todas las peliculas ocurrio un error" });
    }
}

async function handleGetPeliculaByIdRequest(req, res) {
    let id = req.params.id

    try {
        let oid = ObjectId.createFromHexString(id); 
        let pelicula = await peliculaCollection.findOne({ _id: oid });

        if (!pelicula) {
            return res.status(404).send('La ID introducida para la pelicula no existe');
        }
        return res.status(200).send(pelicula);
    }
    catch(e){
        return res.status(400).send('La ID en pelicula no cumple con los 24 caracteres solicitados')
    }
}

async function handleUpdatePeliculaByIdRequest(req, res) {
    let id = req.params.id
    let pelicula = req.body

    try {
        let oid = ObjectId.createFromHexString(id);
        let query = { $set: pelicula };
        let resultado = await peliculaCollection.updateOne({ _id: oid }, query);

        if (resultado.matchedCount === 0) {
            return res.status(404).send('La ID introducida para actualizar la pelicula no existe');
        }
        return res.status(200).send({ mensaje: 'La pelicula fue actualizada correctamente', resultado });
    } 
    catch (e) {
        return res.status(400).send('La ID para actualizar no cumple con los 24 caracteres solicitados');
    }
}

async function handleDeletePeliculaByIdRequest(req, res) {
    let id = req.params.id

    try {
        let oid = ObjectId.createFromHexString(id); 
        let resultado = await peliculaCollection.deleteOne({ _id: oid });

        if (resultado.deletedCount === 0) {
            return res.status(404).send('La ID introducida para borrar la pelicula no existe');
        }
        return res.status(200).send({ mensaje: 'La pelicula fue eliminada correctamente', resultado });
    } 
    catch (e) {
        return res.status(400).send('La ID para borrar no cumple con los 24 caracteres solicitados');
    }
}

export default{
    handleInsertPeliculaRequest,
    handleGetPeliculasRequest,
    handleGetPeliculaByIdRequest,
    handleUpdatePeliculaByIdRequest,
    handleDeletePeliculaByIdRequest
}