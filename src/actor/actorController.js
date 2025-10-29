import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Actor } from './actor.js'

const actorCollection = client.db('cine-db').collection('actores')
const peliculaCollection = client.db('cine-db').collection('peliculas')

async function handleInsertActorRequest(req, res) {
    let datos = req.body;
    let actor = Actor;

    actor.nombre = datos.nombre;
    actor.edad = datos.edad;
    actor.estaRetirado = datos.estaRetirado;
    actor.premios = datos.premios;

    try {
        let pelicula = await peliculaCollection.findOne({ nombre: datos.nombrePelicula });

        if (!pelicula) {
            return res.status(404).send('El nombre de la pelicula introduccida no concuerda con ninguna pelicula de la base de datos');
        }

        actor.idPelicula = pelicula._id.toString();
        let resultado = await actorCollection.insertOne(actor);

        if (!resultado.insertedId) {
            return res.status(400).send('El actor no fue creado lo que evita que se guarde en la base de datos');
        }
        return res.status(201).send({
            mensaje: 'El Actor fue creado y agregado a la base de datos',resultado});
    } 
    catch (e) {
        return res.status(500).send({ error: 'Problema ocurrido en el servidor al intentar guardar al actor' });
    }
}

async function handleGetActoresRequest(req, res) {
    try {
        let actores = await actorCollection.find({}).toArray();
        return res.status(200).send(actores);
    } 
    catch (e) {
        return res.status(500).send({ error: "Al tratar de obtener todos los actores ocurrio un error" });
    }
}

async function handleGetActorByIdRequest(req, res) {
    let id = req.params.id

    try {
        let oid = ObjectId.createFromHexString(id); 
        let actor = await actorCollection.findOne({ _id: oid });

        if (!actor) {
            return res.status(404).send('La ID introducida para el actor no existe');
        }
        return res.status(200).send(actor);
    }
    catch(e){
        return res.status(400).send('La ID en actor no cumple con los 24 caracteres solicitados')
    }
}

async function handleGetActoresByPeliculaIdRequest(req, res) {
     let stringPelicula = req.params.pelicula; 

    try {
        let actores = await actorCollection.find({ idPelicula:stringPelicula }).toArray();

        if (!actores || actores.length === 0) {
            return res.status(404).send('La ID introducida para buscar actores en peliculas no existe');
        }
        return res.status(200).send(actores);
    } 
    catch (e) {
        return res.status(500).send({ error: 'La ID en peliculas no cumple con los 24 caracteres solicitados para buscar al actor' });
    }
}

export default{
    handleInsertActorRequest,
    handleGetActoresRequest,
    handleGetActorByIdRequest,
    handleGetActoresByPeliculaIdRequest
}