import javax.swing.*;
import java.awt.*;

public class EjemploComponentes {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Ventana de ejemplo con boton");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(300, 200);

        // Usar FlowLayout para organizar los elementos en fila
        frame.setLayout(new FlowLayout());

        // Crear una etiqueta y un botón
        JLabel etiqueta = new JLabel("Hola, Java Swing:");
        JButton boton = new JButton("Saludar");

        // Agregar componentes al frame
        frame.add(etiqueta);
        frame.add(boton);

        frame.setVisible(true);
    }
}
