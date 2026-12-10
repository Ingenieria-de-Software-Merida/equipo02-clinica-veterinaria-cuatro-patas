class Hospitalizacion {
  constructor({ idAnimal, numeroBox, fechaIngreso }) 
  {
    if (!idAnimal) 
    {
        throw new Error('La hospitalización debe tener un animal');
    }
    if (!Number.isInteger(numeroBox) || numeroBox < 1 || numeroBox > 8) 
    {
        throw new Error('El box debe estar entre 1 y 8');
    }
    if (!fechaIngreso) 
    {
      throw new Error('La hospitalización debe tener fecha de ingreso');
    }
    this.idAnimal = idAnimal;
    this.numeroBox = numeroBox;
    this.fechaIngreso = fechaIngreso;
  }
}
module.exports = Hospitalizacion;