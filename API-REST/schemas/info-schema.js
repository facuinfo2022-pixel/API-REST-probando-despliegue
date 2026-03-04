const z = require('zod')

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
        description: z.string().optional()    
    })

function validateDato(object) {
    return DatoSchema.safeParse(object)
    //mejor usar safeParse y no parse ya que este me permite
    //validar el objeto y obtener un resultado con el resultado de la validacion,
    //  es decir, si el objeto es valido o no, y 
    // en caso de que no sea valido,
    //  obtener un mensaje de error con los detalles de la validacion,
    //  mientras que parse me lanza una excepcion en caso de que el
    //  objeto no sea valido,
    //  lo que me obliga 
    // a usar un bloque try catch para manejar la excepcion,
    
    //mas adelante incluso podemos usar safeParseAsy 
    // para validar objetos de forma asincrona, por ejemplo, si queremos 
    // nvalidar un objeto que contiene una propiedad que es un archivo,
    //nos permite evitar el bloque mientras se estan validando los datos
}   

function validatePartialDato(object) {
    return DatoSchema.partial().safeParse(object)
    //esto me permite validar un objeto que puede contener solo algunas
    //  de las propiedades del esquema,
}
module.exports = {
    validateDato,
    validatePartialDato
}