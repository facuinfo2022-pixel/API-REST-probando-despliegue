const express = require('express')
const app = express()
const port = process.env.PORT || 3000

const z = require('zod')


//biblioteca nativa de node para generar identificadores unicos, 
// por ejemplo para generar un id unico para cada dato que se agregue a la informacion,
const crypto = require('node:crypto')
const informacion = require('./info.json')

app.disable('x-powered-by')

//MIDDLEWARE

app.use(express.json()) //esto es un middleware 
// que me permite parsear el body de las request,
//  es decir, me permite convertir el body de una 
// request en un objeto de javascript, para pode
// r acceder a sus propiedades.
//me permite guardar la data como una propiedad del objeto req, por ejemplo req.body,

//una alternativa a todo esto es usar la libreria de CORS
//pero cuidado porque pone Access-Control-Allow-Origin: * por defecto, lo que 
// no es recomendable en produccion, ya que permite el acceso a la informacion
//  desde cualquier origen, lo que puede ser un riesgo de seguridad, 
// por lo que es recomendable configurar la libreria de CORS para permitir
//  solo los origines que necesitamos

//el uso seria

//app.use(cors({
//  origin: (origin, callback) => {
    
    //const allowedOrigins = ['http://localhost:3000', 'http://example.com']
    
    //if (allowedOrigins.includes(origin)) {
     //   callback(null, true)
   
   // } else {
  //      callback(new Error('Origen no permitido'))
 //   }

//}))
app.options('/datos/:id', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE')
    res.sendStatus(204)
})
app.get('/', (req, res) => {    
    res.send('Hola, mundo!')
})

app.get('/datos', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*') 
    //el asterisco indica que cualquier origen puede acceder a la informacion,
    //esto es un header que me permite permitir el acceso a la informacion
    //  desde cualquier origen, es decir, desde cualquier dominio,
    //  lo que me permite evitar problemas de CORS, ademas de que me
    //  permite compartir la informacion con otros servicios 
    // o aplicaciones que puedan estar trabajando en el mismo
    //  proyecto, por ejemplo, si tengo una aplicacion frontend 
    // que consume la API REST que estoy creando, puedo permitir
    //  el acceso a la informacion desde el dominio de la aplicacion
    //  frontend, lo que me permite evitar problemas de CORS y tener
    //  una mejor experiencia de desarrollo.

    //si queremos que solo acepte un determinado origen
    //res.header('Access-Control-Allow-Origin', 'http://localhost:3000')
    //tambien podemos definir en una variable los origines permitidos, por ejemplo:
    // const allowedOrigins = ['http://localhost:3000', 'http://example.com']
    // const origin = req.headers.origin

    //NOTA INTERESANTE:

    //EL NAVEGADOR NO ENVIA NUNCA EL ORIGIN CUANDO
    //LA PETICION ES DEL MISMO ORIGIN


    // if (allowedOrigins.includes(origin)) {
    //     res.header('Access-Control-Allow-Origin', origin)
    // }
    res.json(informacion)
})

app.get('/datos/:id', (req, res) => {
    //para recuperar los datos el nombre de la variable
    // debe ser el mismo que el nombre del parametro en la ruta,
    //  en este caso id
    const {id} = req.params
    const dato = informacion.find(item => item.id === parseInt(id))
    if(dato){
        res.json(dato)
    } else {
        res.status(404).json({error: 'Dato no encontrado'})
    }
})

app.get('/datos/:tipo', (req,res) => {
    const {tipo} = req.params

    if(tipo){
        const datosFiltrados = informacion.filter(item => item.tipo.some(t => 
            t.toLowerCase() === tipo.toLowerCase()))
        res.json(datosFiltrados)
    } else {
        res.status(400).json({error: 'Tipo no proporcionado'})
    }
})

app.delete('/datos/:id', (req, res) => {
    const {id} = req.params
    const index = informacion.findIndex(item => item.id === parseInt(id))
    if(index !== -1){
        const deletedData = informacion.splice(index, 1)
        res.json(deletedData[0])
    } else {
        res.status(404).json({error: 'Dato no encontrado'})
    }    
})

//otra opcion a esto sin tener que definir parametros en la ruta, 
// es usar query params, por ejemplo:

//query params me permite enviar parametros a traves de la url, por ejemplo:
// http://localhost:3000/datos?tipo=fruta
// en este caso el parametro tipo se enviaria a traves de la url, y no tendriamos que definirlo en la ruta, 
// por lo que la ruta quedaria asi:
//son como parametros opcionales, ya que no es necesario enviarlos
//  para obtener una respuesta,
/*
app.get('/datos', (req, res) => {
    const {tipo} = req.query    

    if(tipo){
        const datosFiltrados = informacion.filter(item => item.tipo.some(t => 
            t.toLowerCase() === tipo.toLowerCase()))
        res.json(datosFiltrados)
    }
     res.json(informacion)
})


*/

app.post('/datos', (req, res) => {
    const {nombre, tipo} = req.body

    const newinfo = {
        id: crypto.randomUUID(),
        nombre,
        tipo: tipo ?? []
    }
    //nota: esto no seria REST, porque estamos guarando
    //el estado de la apliacacion en memoria, es decir, en la variable informacion,
    informacion.push(newinfo)
    //recordemos que estamos aprendiendo, esto seria una muy mala practica
    //ya que no validamos nada, 
    // no tenemos una base de datos, no tenemos un sistema de autenticacion, etc,
    res.status(201).json(newinfo)
})

//forma de realizalro con ZOD, que es una biblioteca de validacion de datos,
// que me permite definir un esquema de validacion para los datos que recibo en el body de la request,
// y me permite validar los datos de forma sencilla, ademas de que me permite generar tipos de typescript a partir del esquema de validacion, 
// lo que me permite tener una mejor experiencia de desarrollo, ya que me permite tener autocompletado y validacion de tipos en el editor de codigo, 
// lo que me permite evitar errores de tipo en tiempo de ejecucion, ademas de que me permite tener una mejor documentacion del codigo, ya que el esquema de validacion me sirve como documentacion de los datos que espero recibir en el body de la request, 
// lo que me permite tener una mejor comunicacion con otros desarrolladores que puedan estar trabajando en el mismo proyecto, ya que el esquema de validacion me sirve como un contrato entre el cliente y el servidor, es decir, el cliente sabe exactamente que datos debe enviar al servidor, y el servidor sabe exactamente que datos va a recibir del cliente, lo que me permite evitar errores de comunicacion entre el

app.post('/datos', (req, res) => {
    const DatoSchema = z.object({
        nombre: z.string({
            required_error: 'El nombre es requerido',
            invalid_type_error: 'El nombre debe ser una cadena de texto'
        }),
       //tipo: z.array(z.string()).optional(), esto no seria una buena practica
       //ya que el tipo es un array de strings, pero no sabemos 
       // exactamente que tipo de strings va a contener, 
       // por lo que no podemos validar el contenido del array,
       // por lo que lo mejor seria definir un enum con los tipos de datos que esperamos recibir, por ejemplo:
       tipo: z.array(z.enum(['fruta', 'verdura', 'carne']),
       {
        reqired_error: 'El tipo es requerido',
        invalid_type_error: 'El tipo debe ser un array de strings con los siguientes valores: fruta, verdura, carne'
       })
       .optional(),
        edad: z.number().int().positive().optional(),
        descripcion: z.string().url().optional()    
    })
    //lo ideal seria poner todo esto en una carpeta
    // de schemas, y luego importarlo aqui, para tener una mejor organizacion del codigo,
    })

    //si usamos la carpeta schema quedaria mas corto y legibile

app.post('/datos', (req, res) => {
    const {validateDato} = require('./schemas/info-schema.js')
    const validationResult = validateDato(req.body)
    if (!validationResult.success) {
        return res.status(400).json({error: JSON.parse(validationResult.error.issues)})
        //usar esto para enviar un mensaje de error mas detallado,
        //  con los detalles de la validacion, es decir,
        //  que propiedad no paso la validacion, y cual fue el error,
        //  lo que me permite tener una mejor experiencia de desarrollo, 
        // ya que me permite identificar rapidamente el error en los datos 
        // que estoy enviando al servidor, ademas de que me permite tene
        // r una mejor comunicacion con otros desarrolladores que puedan
        //  estar trabajando en el mismo proyecto, ya que el mensaje de error
        //  me sirve como un contrato entre el cliente y el servidor, es decir,
        //  el cliente sabe exactamente que datos debe enviar al servidor, y 
        // el servidor sabe exactamente que datos va a recibir del cliente, 
        // lo que me permite evitar errores de comunicacion entre el cliente y el servidor.
    }
    // Continuar con la lógica de negocio si la validación es exitosa
    const newData = {
        id: crypto.randomUUID(),
        ...validationResult.data
    }
    informacion.push(newData)
    res.status(201).json(newData)
})  

app.patch('/datos/:id', (req, res) => {
   
    const {validatePartialDato} = require('./schemas/info-schema.js')
    const validationResult = validatePartialDato(req.body)
    if (!validationResult.success) {
        // `validationResult.error.issues` ya es un objeto/array; no hacer JSON.parse sobre ello
        return res.status(400).json({ error: validationResult.error.issues })
    }
    const { id } = req.params
    // Normalizar tipos: los ids en `informacion` pueden ser number o string,
    // y `req.params.id` siempre es string. Convierte ambos a string para comparar.
    const movieIndex = informacion.findIndex(item => String(item.id) === String(id))
    if (movieIndex === -1) {
        return res.status(404).json({error: 'Dato no encontrado'})
    }
    const updatedData = {
        ...informacion[movieIndex],
        //nota: los 3 puntos me permiten mantener las propiedades
        //  que ya tiene el dato,
        //  y solo actualizar las propiedades que se envian en el body de la request
        // , es decir, si el dato ya tiene una propiedad nombre,
        //  y en el body de la request se envia una nueva propiedad nombre,
        //  entonces se actualiza el nombre del dato con el nuevo valor 
        // enviado en el body de la request, pero si el dato ya tiene
        //  una propiedad tipo, y en el body de la request no se envia
        //  una nueva propiedad tipo, entonces se mantiene el valor
        //  original de la propiedad tipo del dato, lo que me permite
        //  actualizar solo las propiedades que necesito actualizar, 
        // sin tener que enviar todas las propiedades del dato en el body de la request.
        ...validationResult.data
        // los 3 puntos traen los datos validados del body de la request
    }
    informacion[movieIndex] = updatedData
    res.json(updatedData)
})



app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`)
})       


