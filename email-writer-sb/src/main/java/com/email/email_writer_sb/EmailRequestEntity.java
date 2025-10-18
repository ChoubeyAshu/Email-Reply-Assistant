package com.email.email_writer_sb;

import lombok.Data;

@Data
public class EmailRequestEntity {
    private String emailContent;
    private String tone;
}
