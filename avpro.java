import java.util.Scanner;

public class avpro {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        double product = 1;
        double sum = 0;
        final int COUNT = 5;

        for (int i = 1; i <= COUNT; i++) {
            System.out.print("Enter number " + i + ": ");
            double num = scanner.nextDouble();
            product *= num;
            sum += num;
        }

        double average = sum / COUNT;

        System.out.println("Product: " + product);
        System.out.println("Average: " + average);

        scanner.close();
    }
}